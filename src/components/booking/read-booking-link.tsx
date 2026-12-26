"use client";

import { useEffect } from "react";
import { isServiceId } from "@/content/services";
import { lookName } from "@/content/studio";
import { updateDraft } from "@/lib/booking/store";

/** Fills the form from a link such as /book?service=colour&look=copper-lob. Renders nothing. */
export function ReadBookingLink() {
  useEffect(() => {
    const query = new URLSearchParams(location.search), service = query.get("service"), look = query.get("look");
    if (isServiceId(service)) updateDraft({ service, look: "" });
    if (look && lookName(look)) updateDraft({ look });
  }, []);
  return null;
}
