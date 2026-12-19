/**
 * Contact form configuration.
 *
 * Messages are delivered by email to the site owner through FormSubmit (https://formsubmit.co),
 * a free form-to-email service that needs no backend.
 *
 * One-time activation: the very first submission makes FormSubmit send an activation email to
 * the address below. Open that email and click "Activate Form". After that, every message
 * submitted on the website arrives in that inbox.
 *
 * To use a different service, set VITE_CONTACT_ENDPOINT before building (JSON POST endpoint).
 */

export const CONTACT_EMAIL = "sincehacks2003@gmail.com";

const custom = (import.meta.env.VITE_CONTACT_ENDPOINT as string | undefined)?.trim();

export const CONTACT_FORM_ENDPOINT = custom || `https://formsubmit.co/ajax/${CONTACT_EMAIL}`;

export type ContactPayload = {
  name: string;
  email: string;
  subject: string;
  message: string;
};
