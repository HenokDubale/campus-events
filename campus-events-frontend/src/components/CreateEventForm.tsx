"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { CATEGORIES, labelFor } from "@/lib/constants";
import { createEvent } from "@/services/eventService";
import type { Event } from "@/types/event";

interface FormValues {
  title: string;
  description: string;
  location: string;
  eventDate: string; // value of <input type="datetime-local">
  category: string;
  isPublished: boolean;
}

type FormErrors = Partial<Record<keyof FormValues, string>>;

const EMPTY: FormValues = {
  title: "",
  description: "",
  location: "",
  eventDate: "",
  category: "",
  isPublished: false,
};

function validate(values: FormValues): FormErrors {
  const errors: FormErrors = {};
  if (values.title.trim().length < 3) errors.title = "Enter a title of at least 3 characters.";
  if (!values.description.trim()) errors.description = "Add a short description of the event.";
  if (!values.location.trim()) errors.location = "Enter where the event takes place.";
  if (!values.eventDate || Number.isNaN(new Date(values.eventDate).getTime())) {
    errors.eventDate = "Choose the event date and time.";
  }
  if (!values.category) errors.category = "Choose a category.";
  return errors;
}

export default function CreateEventForm() {
  const router = useRouter();
  const [values, setValues] = useState<FormValues>(EMPTY);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [created, setCreated] = useState<Event | null>(null);

  function handleChange(
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
  ) {
    const { name, value, type } = e.target;
    const next = type === "checkbox" ? (e.target as HTMLInputElement).checked : value;
    setValues((current) => ({ ...current, [name]: next }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setCreated(null);
    setSubmitError(null);

    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSubmitting(true);
    try {
      const event = await createEvent({
        title: values.title.trim(),
        description: values.description.trim(),
        location: values.location.trim(),
        eventDate: new Date(values.eventDate).toISOString(),
        category: values.category,
        isPublished: values.isPublished,
      });
      setCreated(event);
      setValues(EMPTY);
      router.refresh(); // make sure cached pages show the new event
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "The event could not be created.");
    } finally {
      setSubmitting(false);
    }
  }

  const describedBy = (name: keyof FormValues) => (errors[name] ? `${name}-error` : undefined);

  return (
    <form className="form panel" onSubmit={handleSubmit} noValidate>
      {created && (
        <div className="alert alert-success" role="status">
          <strong>Event created.</strong> “{created.title}” has been saved.{" "}
          {created.id && <Link href={`/events/${created.id}`}>View event</Link>}
          {" · "}
          <Link href="/events">See all events</Link>
        </div>
      )}
      {submitError && (
        <div className="alert alert-error" role="alert">
          <strong>Event not created.</strong> {submitError}
        </div>
      )}

      <div className="field">
        <label htmlFor="title">Title *</label>
        <input
          id="title"
          name="title"
          type="text"
          value={values.title}
          onChange={handleChange}
          aria-invalid={Boolean(errors.title)}
          aria-describedby={describedBy("title")}
        />
        {errors.title && <p id="title-error" className="field-error">{errors.title}</p>}
      </div>

      <div className="field">
        <label htmlFor="description">Description *</label>
        <textarea
          id="description"
          name="description"
          rows={5}
          value={values.description}
          onChange={handleChange}
          aria-invalid={Boolean(errors.description)}
          aria-describedby={describedBy("description")}
        />
        {errors.description && (
          <p id="description-error" className="field-error">{errors.description}</p>
        )}
      </div>

      <div className="form-row">
        <div className="field">
          <label htmlFor="location">Location *</label>
          <input
            id="location"
            name="location"
            type="text"
            value={values.location}
            onChange={handleChange}
            aria-invalid={Boolean(errors.location)}
            aria-describedby={describedBy("location")}
          />
          {errors.location && (
            <p id="location-error" className="field-error">{errors.location}</p>
          )}
        </div>

        <div className="field">
          <label htmlFor="eventDate">Event date and time *</label>
          <input
            id="eventDate"
            name="eventDate"
            type="datetime-local"
            value={values.eventDate}
            onChange={handleChange}
            aria-invalid={Boolean(errors.eventDate)}
            aria-describedby={describedBy("eventDate")}
          />
          {errors.eventDate && (
            <p id="eventDate-error" className="field-error">{errors.eventDate}</p>
          )}
        </div>
      </div>

      <div className="field">
        <label htmlFor="category">Category *</label>
        <select
          id="category"
          name="category"
          value={values.category}
          onChange={handleChange}
          aria-invalid={Boolean(errors.category)}
          aria-describedby={describedBy("category")}
        >
          <option value="">Choose a category</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>{labelFor(c)}</option>
          ))}
        </select>
        {errors.category && (
          <p id="category-error" className="field-error">{errors.category}</p>
        )}
      </div>

      <label className="switch" htmlFor="isPublished">
        <input
          id="isPublished"
          name="isPublished"
          type="checkbox"
          checked={values.isPublished}
          onChange={handleChange}
        />
        <span>Publish this event so everyone can see it</span>
      </label>

      <div className="form-actions">
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? "Creating…" : "Create event"}
        </button>
        <button
          type="button"
          className="btn btn-outline"
          disabled={submitting}
          onClick={() => {
            setValues(EMPTY);
            setErrors({});
            setSubmitError(null);
            setCreated(null);
          }}
        >
          Clear form
        </button>
      </div>
    </form>
  );
}
