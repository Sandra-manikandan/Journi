import { Routes, Route } from "react-router-dom";

import Home from "./pages/Home";
import Trips from "./pages/Trips";
import CreateTrip from "./pages/CreateTrip";
import TripDetails from "./pages/TripDetails";

function App() {
  return (
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/trips" element={<Trips />} />
        <Route path="/create-trip" element={<CreateTrip />} />
        <Route path="/trips/:id" element={<TripDetails />} />
      </Routes>
  );
}

export default App;