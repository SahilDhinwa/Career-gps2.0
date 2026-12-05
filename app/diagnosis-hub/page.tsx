
import DiagnosisHubClient from "../../components/diagnosis/DiagnosisHubClient";

import {
  getPublicDiagnosisData,
} from "../../data/diagnosis/serverDatabase";

export default function DiagnosisHubPage() {
  const { diseases, evidenceConditions, filters, references } =
    getPublicDiagnosisData();

  return (
    <div className="font-sans">
      <DiagnosisHubClient
        diseases={diseases}
        evidenceConditions={evidenceConditions}
        filters={filters}
        references={references}
      />
    </div>
  );
}
