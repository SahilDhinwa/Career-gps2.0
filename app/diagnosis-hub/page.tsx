
import DiagnosisHubClient from "../../components/diagnosis/DiagnosisHubClient";

import {
  getPublicDiagnosisData,
} from "../../data/diagnosis/serverDatabase";

export default function DiagnosisHubPage() {
  const { diseases, filters } =
    getPublicDiagnosisData();

  return (
    <div className="font-sans">
      <DiagnosisHubClient
        diseases={diseases}
        filters={filters}
      />
    </div>
  );
}
