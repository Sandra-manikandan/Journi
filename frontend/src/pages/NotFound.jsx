import { EmptyState } from "../components/Feedback";

function NotFound() {
    return (
        <EmptyState
            icon="🗺️"
            title="This page wandered off"
            message="The page you are looking for doesn't exist. Let's get you back to your trips."
            actionLabel="Back to My Trips"
            actionTo="/trips"
        />
    );
}

export default NotFound;
