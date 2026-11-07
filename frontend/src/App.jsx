import { Navigate, Route, Routes } from "react-router-dom";

import AppLayout from "./components/AppLayout";
import RequireAuth, { PublicOnly } from "./components/RequireAuth";
import AuthPage from "./pages/AuthPage";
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
import Journal from "./pages/trip/Journal";

function App() {
    return (
        <Routes>
            <Route element={<PublicOnly />}>
                <Route path="login" element={<AuthPage mode="login" />} />
                <Route path="signup" element={<AuthPage mode="signup" />} />
            </Route>

            <Route element={<RequireAuth />}>
                <Route element={<AppLayout />}>
                    <Route index element={<Navigate to="/trips" replace />} />

                    <Route path="trips" element={<Trips />} />
                    <Route path="trips/new" element={<CreateTrip />} />
                    <Route
                        path="create-trip"
                        element={<Navigate to="/trips/new" replace />}
                    />
                    <Route path="trips/:id/edit" element={<EditTrip />} />

                    <Route path="trips/:id" element={<TripDetails />}>
                        <Route index element={<TripOverview />} />
                        <Route path="stay" element={<Stay />} />
                        <Route path="places" element={<Places />} />
                        <Route path="food" element={<Food />} />
                        <Route path="transport" element={<Transport />} />
                        <Route path="expenses" element={<Expenses />} />
                        <Route path="notes" element={<Notes />} />
                        <Route path="journal" element={<Journal />} />
                    </Route>

                    <Route path="*" element={<NotFound />} />
                </Route>
            </Route>
        </Routes>
    );
}

export default App;
