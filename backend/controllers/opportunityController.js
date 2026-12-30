import mongoose from 'mongoose';
import SDGCategory from '../models/SDGCategory.js';

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const parseNumber = (value) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
};

async function findSdgs(values) {
  const ids = values.filter((value) => mongoose.isValidObjectId(value));
  const numbers = values.map(Number).filter((value) => Number.isInteger(value) && value >= 1 && value <= 17);
  const names = values.filter((value) => !mongoose.isValidObjectId(value) && !Number.isInteger(Number(value)));
  const clauses = [];
  if (ids.length) clauses.push({ _id: { $in: ids } });
  if (numbers.length) clauses.push({ sdgNumber: { $in: numbers } });
  if (names.length) clauses.push({ name: { $in: names } });
  if (!clauses.length) return [];
  return SDGCategory.find({ $or: clauses }).select('_id').lean();
}

function parsePage(query) {
  const page = Math.max(Number.parseInt(query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(Number.parseInt(query.limit, 10) || 9, 1), 50);
  return { page, limit };
}

export function createOpportunityController(Model, { creditFilter = false } = {}) {
  async function list(req, res) {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ message: 'Opportunities are temporarily unavailable because the database is disconnected.' });
    }

    try {
      const { page, limit } = parsePage(req.query);
      const clauses = [{ status: 'open' }];
      const keyword = typeof req.query.keyword === 'string' ? req.query.keyword.trim() : '';
      if (keyword) {
        const search = new RegExp(escapeRegex(keyword), 'i');
        clauses.push({ $or: [{ title: search }, { summary: search }, { description: search }] });
      }

      const location = typeof req.query.location === 'string' ? req.query.location.trim() : '';
      if (location) clauses.push({ location: new RegExp(escapeRegex(location), 'i') });

      const sdgValues = typeof req.query.sdg === 'string' ? req.query.sdg.split(',').filter(Boolean) : [];
      if (sdgValues.length) {
        const sdgs = await findSdgs(sdgValues);
        clauses.push(sdgs.length ? { sdgCategories: { $in: sdgs.map((sdg) => sdg._id) } } : { _id: null });
      }

      if (creditFilter && typeof req.query.credit === 'string') {
        if (req.query.credit === 'true') clauses.push({ creditAvailable: true });
        if (req.query.credit === 'false') clauses.push({ creditAvailable: false });
      }

      const minStipend = parseNumber(req.query.minStipend);
      const maxStipend = parseNumber(req.query.maxStipend);
      if (minStipend !== null || maxStipend !== null) {
        clauses.push({ stipendAmount: {
          ...(minStipend !== null ? { $gte: minStipend } : {}),
          ...(maxStipend !== null ? { $lte: maxStipend } : {})
        } });
      }

      const minDuration = parseNumber(req.query.minDuration);
      const maxDuration = parseNumber(req.query.maxDuration);
      if (minDuration !== null || maxDuration !== null) {
        clauses.push({ durationMonths: {
          ...(minDuration !== null ? { $gte: minDuration } : {}),
          ...(maxDuration !== null ? { $lte: maxDuration } : {})
        } });
      }

      const filter = { $and: clauses };
      const listing = Model.find(filter)
        .populate('organization', 'name description website logoUrl location')
        .populate('sdgCategories', 'sdgNumber name color');
      if (creditFilter) listing.populate('causes', 'name');
      const [items, total] = await Promise.all([
        listing.sort({ createdAt: -1 })
          .skip((page - 1) * limit)
          .limit(limit)
          .lean(),
        Model.countDocuments(filter)
      ]);
      res.json({ items, total, page, pages: Math.max(Math.ceil(total / limit), 1) });
    } catch (error) {
      res.status(500).json({ message: 'Unable to retrieve opportunities.', error: error.message });
    }
  }

  async function detail(req, res) {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ message: 'Opportunity details are temporarily unavailable because the database is disconnected.' });
    }
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: 'Opportunity not found.' });

    try {
      const item = await Model.findOne({ _id: req.params.id, status: 'open' })
        .populate('organization', 'name description website logoUrl location contactEmail')
        .populate('sdgCategories', 'sdgNumber name description color')
        .lean();
      return item ? res.json(item) : res.status(404).json({ message: 'Opportunity not found.' });
    } catch (error) {
      res.status(500).json({ message: 'Unable to retrieve opportunity details.', error: error.message });
    }
  }

  async function filters(req, res) {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ message: 'Opportunity filters are temporarily unavailable because the database is disconnected.' });
    }
    try {
      const [sdgs, locations] = await Promise.all([
        SDGCategory.find().select('sdgNumber name color').sort({ sdgNumber: 1 }).lean(),
        Model.distinct('location', { status: 'open' })
      ]);
      res.json({ sdgs, locations: locations.filter(Boolean).sort((a, b) => a.localeCompare(b)) });
    } catch (error) {
      res.status(500).json({ message: 'Unable to retrieve opportunity filters.', error: error.message });
    }
  }

  return { list, detail, filters };
}
