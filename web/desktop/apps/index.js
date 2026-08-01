"use strict";

import { mountAbout } from "./about.js";
import { mountTerminal } from "../terminal.js";
import { mountProjects } from "./projects.js";
import { mountExperience } from "./experience.js";
import { mountContact } from "./contact.js";
import { mountApi } from "./api-tool.js";
import { mountFound } from "./found.js";

export const apps = {
  about: () => ({ title: "about — hugohdev", mount: mountAbout }),
  terminal: () => ({
    title: "terminal — zsh",
    mount: mountTerminal,
  }),
  projects: () => ({ title: "~/projects", mount: mountProjects }),
  experience: () => ({ title: "~/experience", mount: mountExperience }),
  contact: () => ({ title: "contact", mount: mountContact }),
  api: () => ({ title: "api explorer", mount: mountApi }),
  found: () => ({ title: "~/.secret", mount: mountFound }),
};
