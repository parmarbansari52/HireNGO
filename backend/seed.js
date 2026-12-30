import 'dotenv/config';
import crypto from 'node:crypto';
import mongoose from 'mongoose';
import User from './models/User.js';
import Organization from './models/Organization.js';
import Cause from './models/Cause.js';
import JobType from './models/JobType.js';
import Job from './models/Job.js';

const sampleJobs = [
  {
    title: 'Education Program Coordinator',
    organization: 'Bright Path Initiative',
    city: 'Kampala',
    country: 'Uganda',
    cause: 'Education',
    type: 'Full-time',
    experience: 'Mid level',
    salary: '$42,000–$50,000',
    summary: 'Coordinate community-led learning programs for children and young adults.',
    description: 'Lead education projects with local schools and community partners, helping expand access to inclusive, high-quality learning.',
    responsibilities: ['Coordinate program delivery with local partners', 'Track outcomes and prepare progress reports', 'Support training for educators and volunteers'],
    qualifications: ['Experience coordinating education or community programs', 'Strong communication and planning skills', 'Commitment to inclusive education']
  },
  {
    title: 'Community Health Outreach Officer',
    organization: 'CareBridge Community Health',
    city: 'Nairobi',
    country: 'Kenya',
    cause: 'Healthcare',
    type: 'Full-time',
    experience: 'Entry level',
    salary: '$30,000–$36,000',
    summary: 'Help deliver community health education and connect families with local services.',
    description: 'Work with community health workers to organize outreach, share health information, and improve access to essential services.',
    responsibilities: ['Organize community health sessions', 'Coordinate referrals with local clinics', 'Maintain accurate activity records'],
    qualifications: ['Community outreach or public health experience', 'Comfortable working with diverse communities', 'Clear written and verbal communication']
  },
  {
    title: 'Climate Resilience Project Officer',
    organization: 'Green Horizon Collective',
    city: 'Accra',
    country: 'Ghana',
    cause: 'Environment',
    type: 'Contract',
    experience: 'Mid level',
    salary: '$45,000–$54,000',
    summary: 'Support locally led climate adaptation and environmental resilience projects.',
    description: 'Partner with local organizations to plan practical climate resilience activities and measure their impact.',
    responsibilities: ['Support community adaptation plans', 'Coordinate partner meetings and field visits', 'Collect and summarize project data'],
    qualifications: ['Relevant environmental or development experience', 'Project coordination and reporting skills', 'Interest in community-led climate action']
  },
  {
    title: 'Human Rights Caseworker',
    organization: 'Equal Voice Network',
    city: 'Cape Town',
    country: 'South Africa',
    cause: 'Human Rights',
    type: 'Full-time',
    experience: 'Mid level',
    salary: '$38,000–$46,000',
    summary: 'Assist individuals in accessing rights information, referrals, and support.',
    description: 'Provide respectful, confidential case support and work with partner organizations to connect people with appropriate services.',
    responsibilities: ['Conduct intake and maintain case records', 'Coordinate referrals with partner organizations', 'Contribute to community rights workshops'],
    qualifications: ['Case management or community support experience', 'Excellent listening and documentation skills', 'Respect for confidentiality and human dignity']
  },
  {
    title: 'Community Partnerships Associate',
    organization: 'NeighborWorks Impact',
    city: 'Kigali',
    country: 'Rwanda',
    cause: 'Community',
    type: 'Part-time',
    experience: 'Entry level',
    salary: '$22,000–$28,000',
    summary: 'Build relationships with community groups and support neighborhood initiatives.',
    description: 'Help local partners plan inclusive community activities and connect them with resources and volunteers.',
    responsibilities: ['Maintain relationships with community groups', 'Help coordinate events and volunteer activities', 'Prepare updates for program partners'],
    qualifications: ['Community engagement experience is an advantage', 'Organized and collaborative approach', 'Interest in locally led development']
  },
  {
    title: 'Youth Learning and Mentorship Lead',
    organization: 'Bright Path Initiative',
    city: 'Dar es Salaam',
    country: 'Tanzania',
    cause: 'Education',
    type: 'Contract',
    experience: 'Senior level',
    salary: '$48,000–$58,000',
    summary: 'Develop mentorship activities that help young people build skills and confidence.',
    description: 'Lead the design and delivery of youth mentorship and skills-building activities with schools and community organizations.',
    responsibilities: ['Design mentorship activities with young people', 'Support and coach volunteer mentors', 'Review program feedback and improve delivery'],
    qualifications: ['Experience in youth development or education', 'Experience supporting teams or volunteers', 'Strong facilitation and program design skills']
  }
];

async function seedJobs() {
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is not configured.');
  await mongoose.connect(process.env.MONGODB_URI);

  if (await Job.exists({})) {
    console.log('Jobs already exist; no sample records were added.');
    return;
  }

  const causeNames = [...new Set(sampleJobs.map((job) => job.cause))];
  const typeNames = [...new Set(sampleJobs.map((job) => job.type))];
  const [causes, jobTypes] = await Promise.all([
    Cause.find({ name: { $in: causeNames } }),
    JobType.find({ name: { $in: typeNames } })
  ]);
  const causeByName = new Map(causes.map((cause) => [cause.name, cause]));
  const typeByName = new Map(jobTypes.map((jobType) => [jobType.name, jobType]));
  if (causeByName.size !== causeNames.length || typeByName.size !== typeNames.length) {
    throw new Error('Required cause or job-type options are missing. Restart the backend to initialize them.');
  }

  const passwordHash = crypto.createHash('sha256').update(crypto.randomBytes(64)).digest('hex');
  const owner = await User.findOneAndUpdate(
    { email: 'sample-owner@hirengo.invalid' },
    {
      $setOnInsert: {
        name: 'HireNGO Sample Organization Owner',
        email: 'sample-owner@hirengo.invalid',
        passwordHash,
        role: 'employer'
      }
    },
    { upsert: true, new: true, runValidators: true }
  );
  const organizations = new Map();

  for (const job of sampleJobs) {
    if (!organizations.has(job.organization)) {
      let organization = await Organization.findOne({ name: job.organization, owner: owner._id });
      if (!organization) {
        organization = await Organization.create({
          name: job.organization,
          description: `${job.organization} is a fictional sample nonprofit included to demonstrate HireNGO job listings.`,
          organizationType: 'Nonprofit',
          website: 'https://example.org',
          contactEmail: 'careers@hirengo.example',
          location: `${job.city}, ${job.country}`,
          owner: owner._id
        });
      }
      organizations.set(job.organization, organization);
    }

    const cause = causeByName.get(job.cause);
    const jobType = typeByName.get(job.type);

    await Job.create({
      title: job.title,
      organization: job.organization,
      organizationId: organizations.get(job.organization)._id,
      postedBy: owner._id,
      jobType: jobType._id,
      causes: [cause._id],
      city: job.city,
      location: `${job.city}, ${job.country}`,
      category: job.cause,
      employmentType: job.type,
      experience: job.experience,
      salary: job.salary,
      summary: job.summary,
      description: job.description,
      responsibilities: job.responsibilities,
      qualifications: job.qualifications,
      status: 'open',
      featured: job.experience === 'Senior level'
    });
  }

  console.log(`Added ${sampleJobs.length} fictional sample jobs for HireNGO demonstration.`);
}

seedJobs()
  .catch((error) => {
    console.error(`Job seeding failed: ${error.message}`);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
