import { useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import Layout from "@/components/Layout";
import ReportTemplate from "@/components/ReportTemplate";
import { supabase } from "@/lib/supabase";
import { ArrowLeft, Loader2, AlertCircle } from "lucide-react";

interface ReportData {
  id: string;
  title: string;
  date_time: string;
  location: string;
  target_audience: string;
  objective: string;
  methodology: string;
  participants_boys: number;
  participants_girls: number;
  leaders_count: number;
  evaluation_positive: string;
  evaluation_negative: string;
  recommendations: string;
  unit_logo?: string;
  logos?: string[];
}

export default function ReportView() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [reportData, setReportData] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reportId = searchParams.get("id");
  const reportType = searchParams.get("type") || "session"; // 'session' or 'report'

  useEffect(() => {
    const fetchReport = async () => {
      if (!reportId) {
        setError("ID du rapport non spécifié.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);

        // Déterminer la table (sessions ou reports)
        const tableName = reportType === "report" ? "reports" : "sessions";

        const { data, error: dbError } = await supabase
          .from(tableName)
          .select("*")
          .eq("id", reportId)
          .single();

        if (dbError) {
          throw new Error(`Erreur lors de la récupération du rapport: ${dbError.message}`);
        }

        if (!data) {
          throw new Error("Rapport non trouvé.");
        }

        // Mapper les données au format ReportData
        const mappedData: ReportData = {
          id: data.id,
          title: data.title || "",
          date_time: data.date_time || data.time || new Date().toISOString(),
          location: data.location || "",
          target_audience: data.target_audience || "",
          objective: data.objective || "",
          methodology: data.methodology || data.description_original || "",
          participants_boys: data.participants_boys || 0,
          participants_girls: data.participants_girls || 0,
          leaders_count: data.leaders_count || 0,
          evaluation_positive: data.evaluation_positive || "",
          evaluation_negative: data.evaluation_negative || "",
          recommendations: data.recommendations || "",
          unit_logo: data.unit_logo || undefined,
          logos: Array.isArray(data.logos) ? data.logos : undefined,
        };

        setReportData(mappedData);
      } catch (err: any) {
        console.error("Error fetching report:", err);
        setError(err.message || "Erreur lors du chargement du rapport.");
      } finally {
        setLoading(false);
      }
    };

    fetchReport();
  }, [reportId, reportType]);

  return (
    <Layout>
      <div className="min-h-screen bg-gray-50 py-8">
        {/* Bouton Retour */}
        <div className="max-w-4xl mx-auto mb-6">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <ArrowLeft size={18} />
            <span>Retour</span>
          </button>
        </div>

        {/* État de chargement */}
        {loading && (
          <div className="flex justify-center items-center min-h-[400px]">
            <div className="text-center">
              <Loader2 className="w-12 h-12 animate-spin text-blue-500 mx-auto mb-4" />
              <p className="text-gray-600">Chargement du rapport...</p>
            </div>
          </div>
        )}

        {/* État d'erreur */}
        {error && !loading && (
          <div className="max-w-4xl mx-auto">
            <div className="flex gap-3 p-4 bg-red-50 border border-red-200 rounded-lg">
              <AlertCircle className="w-6 h-6 text-red-500 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold text-red-900">Erreur</h3>
                <p className="text-red-800 mt-1">{error}</p>
              </div>
            </div>
          </div>
        )}

        {/* Affichage du rapport */}
        {reportData && !loading && (
          <div className="bg-white rounded-lg shadow-md p-8 max-w-4xl mx-auto">
            <ReportTemplate 
              data={{
                title: reportData.title,
                dateTime: reportData.date_time,
                location: reportData.location,
                targetAudience: reportData.target_audience,
                objective: reportData.objective,
                methodology: reportData.methodology,
                participantsBoys: reportData.participants_boys,
                participantsGirls: reportData.participants_girls,
                leadersCount: reportData.leaders_count,
                evaluationPositive: reportData.evaluation_positive,
                evaluationNegative: reportData.evaluation_negative,
                recommendations: reportData.recommendations,
                unitLogo: reportData.unit_logo,
                logos: reportData.logos,
              }}
              shmLogo="https://via.placeholder.com/80x80?text=SHM"
            />
          </div>
        )}

        {/* État vide */}
        {!reportData && !loading && !error && (
          <div className="max-w-4xl mx-auto">
            <div className="text-center p-8 bg-white rounded-lg">
              <p className="text-gray-600">Aucun rapport trouvé.</p>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
