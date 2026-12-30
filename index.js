import { runEntrypoint } from "@companion-module/base";
import { ZipCaptionsController } from "./src/controller.js";
import { UpgradeScripts } from "./src/upgrades.js";

runEntrypoint(ZipCaptionsController, UpgradeScripts);
