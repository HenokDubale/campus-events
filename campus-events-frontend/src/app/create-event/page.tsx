import type { Metadata } from "next";
import CreateEventForm from "@/components/CreateEventForm";

export const metadata: Metadata = { title: "Create event" };

export default function CreateEventPage() {
  return (
    <>
      <div className="page-head">
        <h1>Create an event</h1>
        <p>Fill in the details below. Fields marked with * are required.</p>
      </div>
      <CreateEventForm />
    </>
  );
}
