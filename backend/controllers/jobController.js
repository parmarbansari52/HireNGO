import mongoose from 'mongoose';
import Job from '../models/Job.js';
import Cause from '../models/Cause.js';
import JobType from '../models/JobType.js';
import SDGCategory from '../models/SDGCategory.js';

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const splitValues = (value) => (value ? value.split(',').filter(Boolean) : []);

async function findOptionIds(Model, values) {
  const ids = values.filter((value) => mongoose.isValidObjectId(value));
  const names = values.filter((value) => !mongoose.isValidObjectId(value));
  if (names.length) {
    const options = await Model.find({ name: { $in: names.map(escapeRegex).map((name) => new RegExp(`^${name}$`, 'i')) } }).select('_id');
    ids.push(...options.map((option) => option._id.toString()));
  }
  return ids.map((id) => new mongoose.Types.ObjectId(id));
}

function requireDatabase(res) {
  if (mongoose.connection.readyState === 1) return false;
  res.status(503).json({ message: 'Job search is temporarily unavailable because the database is disconnected.' });
  return true;
}

export async function getJobs(req, res) {
  if (requireDatabase(res)) return;

  const page = Math.max(Number.parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(Number.parseInt(req.query.limit, 10) || 10, 1), 50);

  try {
    const clauses = [{ status: 'open' }];
    const keyword = typeof req.query.keyword === 'string' ? req.query.keyword.trim() : '';
    const city = typeof req.query.city === 'string' ? req.query.city.trim() : '';
    const location = typeof req.query.location === 'string' ? req.query.location.trim() : '';

    if (keyword) {
      const regex = new RegExp(escapeRegex(keyword), 'i');
      clauses.push({
        $or: [
          { title: regex },
          { organization: regex },
          { summary: regex },
          { description: regex },
          { category: regex }
        ]
      });
    }

    if (city || location) {
      const regex = new RegExp(escapeRegex(city || location), 'i');
      clauses.push({ $or: [{ city: regex }, { location: regex }] });
    }

    const causeValues = splitValues(req.query.cause);
    if (causeValues.length) {
      const causeIds = await findOptionIds(Cause, causeValues);
      clauses.push(causeIds.length ? { causes: { $in: causeIds } } : { _id: null });
    }

    const jobTypeValues = splitValues(req.query.jobType);
    if (jobTypeValues.length) {
      const jobTypeIds = await findOptionIds(JobType, jobTypeValues);
      const namedJobTypes = jobTypeValues.filter((value) => !mongoose.isValidObjectId(value));
      const jobTypeClauses = [];
      if (jobTypeIds.length) jobTypeClauses.push({ jobType: { $in: jobTypeIds } });
      if (namedJobTypes.length) jobTypeClauses.push({ employmentType: { $in: namedJobTypes } });
      if (jobTypeClauses.length) clauses.push({ $or: jobTypeClauses });
    }

    const sdgValues = splitValues(req.query.sdg);
    if (sdgValues.length) {
      const sdgIds = sdgValues.filter((value) => mongoose.isValidObjectId(value));
      const sdgNumbers = sdgValues.map(Number).filter((value) => Number.isInteger(value) && value >= 1 && value <= 17);
      const sdgNames = sdgValues.filter((value) => !mongoose.isValidObjectId(value) && !Number.isInteger(Number(value)));
      const sdgClauses = [];
      if (sdgIds.length) sdgClauses.push({ _id: { $in: sdgIds } });
      if (sdgNumbers.length) sdgClauses.push({ sdgNumber: { $in: sdgNumbers } });
      if (sdgNames.length) sdgClauses.push({ name: { $in: sdgNames } });
      const matchingSdgs = sdgClauses.length ? await SDGCategory.find({ $or: sdgClauses }).distinct('_id') : [];
      clauses.push(matchingSdgs.length ? { sdgCategories: { $in: matchingSdgs } } : { _id: null });
    }

    const employmentTypes = splitValues(req.query.employmentType);
    if (employmentTypes.length) clauses.push({ employmentType: { $in: employmentTypes } });

    const experiences = splitValues(req.query.experience);
    if (experiences.length) clauses.push({ experience: { $in: experiences } });

    const filter = { $and: clauses };
    const sort = req.query.sort === 'title'
      ? { title: 1 }
      : req.query.sort === 'featured'
        ? { featured: -1, createdAt: -1 }
        : { createdAt: -1 };

    const [jobs, total] = await Promise.all([
      Job.find(filter)
        .populate('organizationId', 'name description website logoUrl location contactEmail')
        .populate('causes', 'name')
        .populate('jobType', 'name')
        .sort(sort)
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Job.countDocuments(filter)
    ]);

    res.json({
      jobs,
      total,
      page,
      pages: Math.max(Math.ceil(total / limit), 1)
    });
  } catch (error) {
    res.status(500).json({ message: 'Unable to retrieve jobs.', error: error.message });
  }
}

export async function getJobFilters(req, res) {
  if (requireDatabase(res)) return;

  try {
    const [causes, jobTypes, cities, sdgs] = await Promise.all([
      Cause.find({ isActive: true }).select('name description').sort({ name: 1 }).lean(),
      JobType.find({ isActive: true }).select('name description').sort({ name: 1 }).lean(),
      Job.distinct('city', { status: 'open', city: { $exists: true, $ne: '' } }),
      SDGCategory.find().select('sdgNumber name color').sort({ sdgNumber: 1 }).lean()
    ]);
    res.json({ causes, jobTypes, cities: cities.sort((a, b) => a.localeCompare(b)), sdgs });
  } catch (error) {
    res.status(500).json({ message: 'Unable to retrieve job filters.', error: error.message });
  }
}

export async function getJobById(req, res) {
  if (requireDatabase(res)) return;
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: 'Job not found.' });

  try {
    const job = await Job.findOne({ _id: req.params.id, status: 'open' })
      .populate('organizationId', 'name description website logoUrl location contactEmail')
      .populate('causes', 'name description')
      .populate('jobType', 'name')
      .populate('sdgCategories', 'sdgNumber name description color')
      .lean();
    return job ? res.json(job) : res.status(404).json({ message: 'Job not found.' });
  } catch (error) {
    res.status(500).json({ message: 'Unable to retrieve the job.', error: error.message });
  }
}
