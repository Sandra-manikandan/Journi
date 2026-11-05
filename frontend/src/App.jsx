import { Route, Routes } from "react-router-dom";

import AppLayout from "./components/AppLayout";
import Home from "./pages/Home";
import Trips from "./pages/Trips";
import CreateTrip from "./pages/CreateTrip";
import EditTrip from "./pages/EditTrip";
import TripDetails from "./pages/TripDetails";
import NotFound from "./pages/NotFound";

import TripOverview from "./pages/trip/TripOverview";
import Stay from "./pages/trip/Stay";
import Places from "./pages/trip/Places";
import Food from "./pages/trip/Food";
import Transport from "./pages/trip/Transport";
import Expenses from "./pages/trip/Expenses";
import Notes from "./pages/trip/Notes";

function App() {
    return (
        <Routes>
            <Route element={<AppLayout />}>
                <Route index element={<Home />} />
                <Route path="trips" element={<Trips />} />
                <Route path="trips/new" element={<CreateTrip />} />
                <Route path="create-trip" element={<CreateTrip />} />
                <Route path="trips/:id/edit" element={<EditTrip />} />

                <Route path="trips/:id" element={<TripDetails />}>
                    <Route index element={<TripOverview />} />
                    <Route path="stay" element={<Stay />} />
                    <Route path="places" element={<Places />} />
                    <Route path="food" element={<Food />} />
                    <Route path="transport" element={<Transport />} />
                    <Route path="expenses" element={<Expenses />} />
                    <Route path="notes" element={<Notes />} />
                </Route>

                <Route path="*" element={<NotFound />} />
            </Route>
        </Routes>
    );
}

export default App;
