import mongoose from 'mongoose';
import Organization from '../models/Organization.js';
import SDGCategory from '../models/SDGCategory.js';
import Job from '../models/Job.js';
import Internship from '../models/Internship.js';
import Fellowship from '../models/Fellowship.js';

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export async function listOrganizations(req, res) {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ message: 'NGO directory is temporarily unavailable because the database is disconnected.' });
  }

  try {
    const page = Math.max(Number.parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(Number.parseInt(req.query.limit, 10) || 12, 1), 50);
    const clauses = [{ isPublished: { $ne: false } }];
    const searchTerm = typeof req.query.search === 'string' ? req.query.search.trim() : '';
    const location = typeof req.query.location === 'string' ? req.query.location.trim() : '';
    if (searchTerm) {
      const search = new RegExp(escapeRegex(searchTerm), 'i');
      clauses.push({ $or: [{ name: search }, { description: search }, { organizationType: search }] });
    }
    if (location) clauses.push({ location: new RegExp(escapeRegex(location), 'i') });

    if (typeof req.query.sdg === 'string' && req.query.sdg) {
      const values = req.query.sdg.split(',').filter(Boolean);
      const ids = values.filter((value) => mongoose.isValidObjectId(value));
      const numbers = values.map(Number).filter((value) => Number.isInteger(value) && value >= 1 && value <= 17);
      const names = values.filter((value) => !mongoose.isValidObjectId(value) && !Number.isInteger(Number(value)));
      const sdgClauses = [];
      if (ids.length) sdgClauses.push({ _id: { $in: ids } });
      if (numbers.length) sdgClauses.push({ sdgNumber: { $in: numbers } });
      if (names.length) sdgClauses.push({ name: { $in: names } });
      const matchingSdgs = sdgClauses.length ? await SDGCategory.find({ $or: sdgClauses }).distinct('_id') : [];
      clauses.push(matchingSdgs.length ? { sdgCategories: { $in: matchingSdgs } } : { _id: null });
    }

    const filter = { $and: clauses };
    const [organizations, total] = await Promise.all([
      Organization.find(filter)
        .populate('sdgCategories', 'sdgNumber name color')
        .populate('causes', 'name')
        .sort({ name: 1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Organization.countDocuments(filter)
    ]);
    res.json({ items: organizations, total, page, pages: Math.max(Math.ceil(total / limit), 1) });
  } catch (error) {
    res.status(500).json({ message: 'Unable to retrieve NGOs.', error: error.message });
  }
}

export async function getOrganization(req, res) {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ message: 'NGO profile is temporarily unavailable because the database is disconnected.' });
  }
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: 'NGO not found.' });

  try {
    const organization = await Organization.findOne({
      _id: req.params.id,
      isPublished: { $ne: false }
    })
      .populate('sdgCategories', 'sdgNumber name description color')
      .populate('causes', 'name description')
      .lean();
    if (!organization) return res.status(404).json({ message: 'NGO not found.' });

    const [jobs, internships, fellowships] = await Promise.all([
      Job.countDocuments({ organizationId: organization._id, status: 'open' }),
      Internship.countDocuments({ organization: organization._id, status: 'open' }),
      Fellowship.countDocuments({ organization: organization._id, status: 'open' })
    ]);
    res.json({ ...organization, opportunities: { jobs, internships, fellowships } });
  } catch (error) {
    res.status(500).json({ message: 'Unable to retrieve NGO profile.', error: error.message });
  }
}

export async function getOrganizationFilters(req, res) {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ message: 'NGO filters are temporarily unavailable because the database is disconnected.' });
  }
  try {
    const [sdgs, locations] = await Promise.all([
      SDGCategory.find().select('sdgNumber name color').sort({ sdgNumber: 1 }).lean(),
      Organization.distinct('location', { isPublished: { $ne: false } })
    ]);
    res.json({ sdgs, locations: locations.filter(Boolean).sort((a, b) => a.localeCompare(b)) });
  } catch (error) {
    res.status(500).json({ message: 'Unable to retrieve NGO filters.', error: error.message });
  }
}
