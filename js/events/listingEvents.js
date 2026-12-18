import { getListingData, setupListingValidation } from "../utils/listingValidation.js";
import { createListing } from "../api/listings.js";
import { clearMessage, showMessage } from "../ui/showMessage.js";

const messageSelector = "[data-create-listing-message]";

export function setupCreateListingForm() {
  const form = document.querySelector("[data-create-listing-form]");

  if (!form) {
    return;
  }

  const validateForm = setupListingValidation(form, {
    endsAt(value) {
      if (!value) return "Choose an auction end date and time.";
      if (!(Date.parse(value) > Date.now()))
        return "Choose an auction end date in the future.";
    },
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearMessage(messageSelector);

    if (!validateForm()) {
      return;
    }

    const submitButton = form.querySelector("[data-create-listing-button]");
    submitButton.disabled = true;
    submitButton.textContent = "Creating...";

    try {
      const listingData = getListingData(form);
      listingData.endsAt = new Date(form.elements.endsAt.value).toISOString();
      if (!listingData.media.length) delete listingData.media;
      const listing = await createListing(listingData);
      showMessage("Listing created successfully.", "success", messageSelector);

      setTimeout(() => {
        window.location.href = `listing.html?id=${encodeURIComponent(listing.id)}`;
      }, 800);
    } catch (error) {
      showMessage(error.message, "error", messageSelector);
      submitButton.disabled = false;
      submitButton.textContent = "Complete";
    }
  });
}
