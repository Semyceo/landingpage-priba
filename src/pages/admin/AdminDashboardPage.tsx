import { useEffect, useState } from "react";
import { FilePlus2, Home, PencilLine } from "lucide-react";
import { Link, useNavigate } from "react-router";
import { adminService } from "@/features/admin/api/adminService";
import { slugify } from "@/lib/utils";
import { LoadingState, ErrorState } from "@/components/ui/StateViews";
import type { ImmeubleRow, PribaSiteProjectRow } from "@/types/database";

interface DashboardRow {
  immeuble: ImmeubleRow;
  project: PribaSiteProjectRow | null;
}

export function AdminDashboardPage() {
  const navigate = useNavigate();
  const [rows, setRows] = useState<DashboardRow[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [creatingId, setCreatingId] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    Promise.all([adminService.listPribaImmeubles(), adminService.listAllProjects()])
      .then(([immeubles, projects]) => {
        if (!isMounted) return;
        setRows(
          immeubles.map((immeuble) => ({
            immeuble,
            project: projects.find((p) => p.immeuble_id === immeuble.id) ?? null,
          })),
        );
      })
      .catch((err: Error) => {
        if (isMounted) setError(err.message);
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  async function handleCreateProject(row: DashboardRow) {
    setCreatingId(row.immeuble.id);
    try {
      const created = await adminService.createProject({
        immeuble_id: row.immeuble.id,
        slug: slugify(row.immeuble.nom_projet),
      });
      navigate(`/admin/projets/${created.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur inconnue");
      setCreatingId(null);
    }
  }

  if (isLoading) {
    return <LoadingState label="Chargement des immeubles PRIBA…" />;
  }

  return (
    <div>
      <Link
        to="/admin/accueil"
        className="mb-8 flex items-center justify-between gap-4 rounded-2xl border border-line bg-white p-6 transition-colors hover:border-gold"
      >
        <div className="flex items-start gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-navy text-gold">
            <Home className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="font-display text-xl text-navy">Page d'accueil du site</h2>
            <p className="mt-1 text-sm text-stone">
              Modifier les textes et les photos publiés sur priba.tn — sans
              changer la structure de la page.
            </p>
          </div>
        </div>
        <span className="hidden shrink-0 rounded-full bg-navy px-4 py-2 text-xs font-medium uppercase tracking-wider text-ivory sm:inline">
          Modifier
        </span>
      </Link>

      <div className="mb-8">
        <h1 className="font-display text-3xl text-navy">
          Fiches vitrine des projets
        </h1>
        <p className="mt-2 text-sm text-stone">
          Gérez les textes, photos, plans et visites virtuelles publiés sur le
          site public à partir des immeubles de votre entreprise.
        </p>
      </div>

      {error && <ErrorState message={error} />}

      <div className="overflow-hidden rounded-2xl border border-line bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-ivory-soft text-xs uppercase tracking-wider text-stone">
            <tr>
              <th className="px-5 py-3">Immeuble</th>
              <th className="px-5 py-3">Statut ERP</th>
              <th className="px-5 py-3">Fiche vitrine</th>
              <th className="px-5 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((row) => (
              <tr key={row.immeuble.id}>
                <td className="px-5 py-4 font-medium text-navy">
                  {row.immeuble.nom_projet}
                  {row.immeuble.adresse && (
                    <p className="mt-1 text-xs text-stone">{row.immeuble.adresse}</p>
                  )}
                </td>
                <td className="px-5 py-4 text-stone">{row.immeuble.statut ?? "—"}</td>
                <td className="px-5 py-4">
                  {row.project ? (
                    <span
                      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${
                        row.project.is_published
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {row.project.is_published ? "Publiée" : "Brouillon"}
                    </span>
                  ) : (
                    <span className="inline-flex items-center rounded-full bg-stone-100 px-3 py-1 text-xs font-medium text-stone">
                      Non créée
                    </span>
                  )}
                </td>
                <td className="px-5 py-4 text-right">
                  {row.project ? (
                    <button
                      type="button"
                      onClick={() => navigate(`/admin/projets/${row.project?.id}`)}
                      className="inline-flex items-center gap-2 rounded-full border border-navy/20 px-4 py-2 text-xs font-medium text-navy hover:border-navy"
                    >
                      <PencilLine className="h-3.5 w-3.5" />
                      Gérer
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={creatingId === row.immeuble.id}
                      onClick={() => handleCreateProject(row)}
                      className="inline-flex items-center gap-2 rounded-full bg-navy px-4 py-2 text-xs font-medium text-ivory hover:bg-navy-light disabled:opacity-60"
                    >
                      <FilePlus2 className="h-3.5 w-3.5" />
                      {creatingId === row.immeuble.id ? "Création…" : "Créer la fiche"}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
