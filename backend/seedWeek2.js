import 'dotenv/config';
import crypto from 'node:crypto';
import mongoose from 'mongoose';
import User from './models/User.js';
import Organization from './models/Organization.js';
import Cause from './models/Cause.js';
import JobType from './models/JobType.js';
import SDGCategory from './models/SDGCategory.js';
import Internship from './models/Internship.js';
import Fellowship from './models/Fellowship.js';
import FAQ from './models/FAQ.js';

const sdgCatalog = [
  'No Poverty', 'Zero Hunger', 'Good Health and Well-being', 'Quality Education',
  'Gender Equality', 'Clean Water and Sanitation', 'Affordable and Clean Energy',
  'Decent Work and Economic Growth', 'Industry, Innovation and Infrastructure',
  'Reduced Inequalities', 'Sustainable Cities and Communities',
  'Responsible Consumption and Production', 'Climate Action', 'Life Below Water',
  'Life on Land', 'Peace, Justice and Strong Institutions', 'Partnerships for the Goals'
];

const opportunityData = [
  {
    model: 'internship',
    title: 'Community Learning Intern',
    organization: 'Bright Path Initiative',
    location: 'Kampala, Uganda',
    cause: 'Education',
    sdg: 4,
    summary: 'Support after-school learning activities and help create welcoming spaces for young learners.',
    description: 'Work with educators and community partners to prepare learning activities, support student participation, and document program feedback.',
    durationMonths: 4,
    stipendAmount: 450,
    creditAvailable: true
  },
  {
    model: 'internship',
    title: 'Climate Action Research Intern',
    organization: 'Green Horizon Collective',
    location: 'Accra, Ghana',
    cause: 'Environment',
    sdg: 13,
    summary: 'Help local partners collect insights for community-led climate resilience projects.',
    description: 'Support field research, organize community findings, and contribute to practical climate adaptation resources.',
    durationMonths: 3,
    stipendAmount: 300,
    creditAvailable: false
  },
  {
    model: 'internship',
    title: 'Public Health Outreach Intern',
    organization: 'CareBridge Community Health',
    location: 'Nairobi, Kenya',
    cause: 'Healthcare',
    sdg: 3,
    summary: 'Assist with health education sessions and outreach coordination in local communities.',
    description: 'Help community health teams prepare outreach activities, organize educational materials, and summarize participant feedback.',
    durationMonths: 6,
    stipendAmount: 500,
    creditAvailable: true
  },
  {
    model: 'fellowship',
    title: 'Inclusive Education Leadership Fellowship',
    organization: 'Bright Path Initiative',
    location: 'Kampala, Uganda',
    cause: 'Education',
    sdg: 4,
    summary: 'A supported fellowship for emerging leaders building more inclusive community education.',
    description: 'Fellows collaborate with schools and community organizations, receive mentorship, and develop a practical education access project.',
    durationMonths: 12,
    stipendAmount: 1200
  },
  {
    model: 'fellowship',
    title: 'Community Climate Innovators Fellowship',
    organization: 'Green Horizon Collective',
    location: 'Accra, Ghana',
    cause: 'Environment',
    sdg: 13,
    summary: 'Develop and test a locally designed solution to a climate challenge.',
    description: 'Fellows receive mentorship and a monthly stipend while working with local partners to develop a measurable climate resilience project.',
    durationMonths: 9,
    stipendAmount: 1500
  }
];

const faqData = [
  {
    question: 'How do I apply for an opportunity?',
    answer: 'Open an opportunity listing and select Apply Now. The organization provides the application instructions or application link.',
    category: 'Applicants',
    sortOrder: 1
  },
  {
    question: 'Are internships paid?',
    answer: 'Each internship listing shows its stipend and whether academic credit is available. Review the individual opportunity details for current terms.',
    category: 'Internships',
    sortOrder: 2
  },
  {
    question: 'What are Sustainable Development Goals?',
    answer: 'The Sustainable Development Goals are 17 global goals adopted by the United Nations. HireNGO uses them to help people discover opportunities and organizations by impact area.',
    category: 'General',
    sortOrder: 3
  },
  {
    question: 'How can my nonprofit appear in the NGO directory?',
    answer: 'Contact the HireNGO team with your organization details. Directory profiles are published after the information is reviewed.',
    category: 'Organizations',
    sortOrder: 4
  }
];

async function seedWeek2() {
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is not configured.');
  await mongoose.connect(process.env.MONGODB_URI);

  await SDGCategory.bulkWrite(sdgCatalog.map((name, index) => ({
    updateOne: {
      filter: { sdgNumber: index + 1 },
      update: { $setOnInsert: { sdgNumber: index + 1, name } },
      upsert: true
    }
  })));

  const passwordHash = crypto.createHash('sha256').update(crypto.randomBytes(64)).digest('hex');
  const owner = await User.findOneAndUpdate(
    { email: 'sample-owner@hirengo.invalid' },
    { $setOnInsert: { name: 'HireNGO Sample Organization Owner', email: 'sample-owner@hirengo.invalid', passwordHash, role: 'employer' } },
    { upsert: true, new: true, runValidators: true }
  );
  await Promise.all(['Education', 'Healthcare', 'Environment', 'Human Rights', 'Community'].map((name) =>
    Cause.updateOne({ name }, { $setOnInsert: { name, isActive: true } }, { upsert: true })
  ));
  await JobType.updateOne(
    { name: 'Internship' },
    { $setOnInsert: { name: 'Internship', isActive: true } },
    { upsert: true }
  );
  const [causes, jobTypes] = await Promise.all([
    Cause.find({ name: { $in: [...new Set(opportunityData.map((item) => item.cause))] } }),
    JobType.find({ name: { $in: ['Internship', 'Fellowship'] } })
  ]);
  const causeByName = new Map(causes.map((item) => [item.name, item]));
  const internshipType = jobTypes.find((item) => item.name === 'Internship');
  const sdgs = await SDGCategory.find({ sdgNumber: { $in: [...new Set(opportunityData.map((item) => item.sdg))] } });
  const sdgByNumber = new Map(sdgs.map((item) => [item.sdgNumber, item]));
  const organizationByName = new Map();
  const organizationMetadata = {
    'Bright Path Initiative': { cause: 'Education', sdg: 4, city: 'Kampala, Uganda' },
    'Green Horizon Collective': { cause: 'Environment', sdg: 13, city: 'Accra, Ghana' },
    'CareBridge Community Health': { cause: 'Healthcare', sdg: 3, city: 'Nairobi, Kenya' }
  };

  for (const [name, metadata] of Object.entries(organizationMetadata)) {
    let organization = await Organization.findOne({ name });
    if (!organization) {
      organization = await Organization.create({
        name,
        description: `${name} is a fictional sample nonprofit included to demonstrate HireNGO.`,
        organizationType: 'Nonprofit',
        website: 'https://example.org',
        contactEmail: 'careers@hirengo.example',
        location: metadata.city,
        owner: owner._id
      });
    }
    const cause = causeByName.get(metadata.cause);
    const sdg = sdgByNumber.get(metadata.sdg);
    await Organization.updateOne(
      { _id: organization._id },
      { $addToSet: { causes: cause?._id, sdgCategories: sdg?._id } }
    );
    organizationByName.set(name, organization);
  }

  for (const item of opportunityData) {
    const Model = item.model === 'internship' ? Internship : Fellowship;
    const organization = organizationByName.get(item.organization);
    const cause = causeByName.get(item.cause);
    const sdg = sdgByNumber.get(item.sdg);
    const existing = await Model.findOne({ title: item.title, organization: organization._id });
    if (existing) continue;

    const common = {
      title: item.title,
      organization: organization._id,
      summary: item.summary,
      description: item.description,
      location: item.location,
      durationMonths: item.durationMonths,
      stipendAmount: item.stipendAmount,
      stipendCurrency: 'USD',
      sdgCategories: [sdg._id],
      applicationUrl: organization.contactEmail ? `mailto:${organization.contactEmail}` : '',
      status: 'open'
    };
    if (item.model === 'internship') {
      await Internship.create({
        ...common,
        city: item.location.split(',')[0],
        jobType: internshipType?._id,
        creditAvailable: item.creditAvailable,
        causes: cause ? [cause._id] : []
      });
    } else {
      await Fellowship.create(common);
    }
  }

  for (const faq of faqData) {
    await FAQ.updateOne({ question: faq.question }, { $setOnInsert: faq }, { upsert: true });
  }

  console.log('Week 2 sample internships, fellowships, NGO metadata, and FAQs are ready.');
}

seedWeek2()
  .catch((error) => {
    console.error(`Week 2 seed failed: ${error.message}`);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
