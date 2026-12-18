const maxTitleLength = 80;
const maxDescriptionLength = 1000;
const maxTags = 8;

function parseTags(value) {
  return value
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean);
}

function isImageUrl(value) {
  if (!/^https?:\/\//i.test(value)) return false;
  try {
    return Boolean(new URL(value).hostname);
  } catch {
    return false;
  }
}

const rules = {
  title(value) {
    if (!value) return "Enter a listing title.";
    if (value.length > maxTitleLength)
      return `Shorten the title to ${maxTitleLength} characters or fewer.`;
  },
  description(value) {
    if (value.length > maxDescriptionLength)
      return `Shorten the description to ${maxDescriptionLength} characters or fewer.`;
  },
  tags(value) {
    const tags = parseTags(value);
    if (value && !tags.length) return "Enter a tag or leave this field empty.";
    if (tags.length > maxTags) return `Use up to ${maxTags} tags.`;
  },
  imageUrl(value) {
    if (value && !isImageUrl(value))
      return "Enter an image URL starting with http:// or https://.";
  },
};

const hints = {
  title: `Up to ${maxTitleLength} characters.`,
  description: `Up to ${maxDescriptionLength} characters.`,
  tags: `Up to ${maxTags} tags, separated by commas.`,
};

export function setupListingValidation(form, extraRules = {}) {
  const validators = { ...rules, ...extraRules };
  const fields = Array.from(form.elements).filter((field) =>
    Object.hasOwn(validators, field.name)
  );

  for (const field of fields) {
    const error = document.createElement("div");
    error.className = "invalid-feedback";
    error.id = field.id + "-error";
    field.after(error);
    field.setAttribute("aria-describedby", error.id);

    if (hints[field.name]) {
      const hint = document.createElement("div");
      hint.className = "form-text";
      hint.id = field.id + "-hint";
      hint.textContent = hints[field.name];
      field.after(hint);
      field.setAttribute("aria-describedby", hint.id + " " + error.id);
    }

    field.addEventListener("input", () => {
      if (field.hasAttribute("aria-invalid")) validate(field);
    });
  }

  function validate(field) {
    const message = validators[field.name](field.value.trim());
    document.getElementById(field.id + "-error").textContent = message || "";
    field.classList.toggle("is-invalid", Boolean(message));
    if (message) field.setAttribute("aria-invalid", "true");
    else field.removeAttribute("aria-invalid");
    return !message;
  }

  return function validateForm() {
    const invalidFields = fields.filter((field) => !validate(field));
    invalidFields[0]?.focus();
    return invalidFields.length === 0;
  };
}

export function getListingData(form) {
  const fields = form.elements;
  const title = fields.title.value.trim();
  const imageUrl = fields.imageUrl.value.trim();
  return {
    title,
    description: fields.description.value.trim(),
    tags: parseTags(fields.tags.value),
    media: imageUrl ? [{ url: imageUrl, alt: title }] : [],
  };
}
