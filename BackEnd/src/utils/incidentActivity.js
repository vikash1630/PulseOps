import IncidentActivity from "../models/incidentActivity.model.js";

const logIncidentActivity = async ({
  incident,
  workspace,
  performedBy,
  action,
  details,
  oldValue,
  newValue
}) => {
  return IncidentActivity.create({
    incident,
    workspace,
    performedBy,
    action,
    details,
    oldValue,
    newValue
  });
};

export default logIncidentActivity;