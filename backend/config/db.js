import mongoose from 'mongoose';

export async function connectDB() {
  if (!process.env.MONGODB_URI) return false;

  try {
    await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 3000 });
    console.log('MongoDB connected');
    await initializeCollections();
    return true;
  } catch (error) {
    console.error(`MongoDB connection failed: ${error.message}`);
    return false;
  }
}

async function initializeCollections() {
  const modelModules = await Promise.all([
    import('../models/User.js'),
    import('../models/Organization.js'),
    import('../models/Job.js'),
    import('../models/Cause.js'),
    import('../models/Application.js'),
    import('../models/SavedJob.js'),
    import('../models/JobType.js'),
    import('../models/SDGCategory.js'),
    import('../models/Internship.js'),
    import('../models/Fellowship.js'),
    import('../models/FAQ.js'),
    import('../models/ContactMessage.js')
  ]);

  await Promise.all(modelModules.map(async ({ default: Model }) => {
    if (!mongoose.connection.collections[Model.collection.collectionName]) {
      await Model.createCollection();
    }
    await Model.syncIndexes();
  }));

  const Cause = mongoose.model('Cause');
  const JobType = mongoose.model('JobType');
  const SDGCategory = mongoose.model('SDGCategory');
  await Promise.all([
    Cause.bulkWrite(['Education', 'Healthcare', 'Environment', 'Human Rights', 'Community'].map((name) => ({
      updateOne: {
        filter: { name },
        update: { $setOnInsert: { name, isActive: true } },
        upsert: true
      }
    }))),
    JobType.bulkWrite(['Full-time', 'Part-time', 'Contract', 'Internship', 'Volunteer'].map((name) => ({
      updateOne: {
        filter: { name },
        update: { $setOnInsert: { name, isActive: true } },
        upsert: true
      }
    }))),
    SDGCategory.bulkWrite([
      ['No Poverty', 'End poverty in all its forms everywhere'],
      ['Zero Hunger', 'End hunger, achieve food security and improved nutrition'],
      ['Good Health and Well-being', 'Ensure healthy lives and promote well-being for all'],
      ['Quality Education', 'Ensure inclusive and equitable quality education'],
      ['Gender Equality', 'Achieve gender equality and empower all women and girls'],
      ['Clean Water and Sanitation', 'Ensure availability and sustainable management of water'],
      ['Affordable and Clean Energy', 'Ensure access to affordable, reliable, sustainable energy'],
      ['Decent Work and Economic Growth', 'Promote sustained, inclusive economic growth and decent work'],
      ['Industry, Innovation and Infrastructure', 'Build resilient infrastructure and foster innovation'],
      ['Reduced Inequalities', 'Reduce inequality within and among countries'],
      ['Sustainable Cities and Communities', 'Make cities and human settlements inclusive and sustainable'],
      ['Responsible Consumption and Production', 'Ensure sustainable consumption and production patterns'],
      ['Climate Action', 'Take urgent action to combat climate change'],
      ['Life Below Water', 'Conserve and sustainably use oceans and marine resources'],
      ['Life on Land', 'Protect, restore and promote sustainable use of terrestrial ecosystems'],
      ['Peace, Justice and Strong Institutions', 'Promote peaceful and inclusive societies'],
      ['Partnerships for the Goals', 'Strengthen the means of implementation and partnerships']
    ].map(([name, description], index) => ({
      updateOne: {
        filter: { sdgNumber: index + 1 },
        update: { $setOnInsert: { sdgNumber: index + 1, name, description } },
        upsert: true
      }
    })))
  ]);
  console.log('HireNGO collections initialized');
}
