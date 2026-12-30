import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import JobListing from './pages/JobListing';
import JobDetails from './pages/JobDetails';
import OpportunityListing from './pages/OpportunityListing';
import OpportunityDetails from './pages/OpportunityDetails';
import NgoDirectory from './pages/NgoDirectory';
import NgoProfile from './pages/NgoProfile';
import ContactUs from './pages/ContactUs';
import FaqPage from './pages/FaqPage';

export default function App() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<JobListing />} />
        <Route path="/jobs/:id" element={<JobDetails />} />
        <Route path="/internships" element={<OpportunityListing type="internships" title="Internships with impact" description="Build practical skills while supporting organizations creating a more equitable world." internship />} />
        <Route path="/internships/:id" element={<OpportunityDetails type="internships" label="Internship" />} />
        <Route path="/fellowships" element={<OpportunityListing type="fellowships" title="Fellowships for changemakers" description="Explore funded programs that help emerging leaders turn ideas into lasting impact." />} />
        <Route path="/fellowships/:id" element={<OpportunityDetails type="fellowships" label="Fellowship" />} />
        <Route path="/ngos" element={<NgoDirectory />} />
        <Route path="/ngos/:id" element={<NgoProfile />} />
        <Route path="/contact" element={<ContactUs />} />
        <Route path="/faq" element={<FaqPage />} />
      </Routes>
    </>
  );
}
