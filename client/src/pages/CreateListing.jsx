import ListingForm from "../components/ListingForm";

export const CreateListing = () => (
  <ListingForm title="Post a property" submitLabel="Publish listing" endpoint="/api/listing/create" />
);
