import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowLeft,
  Bell,
  CheckCircle2,
  Eye,
  FileText,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  XCircle
} from "lucide-react";
import "./styles.css";

type ReleaseStatus = "Pending" | "Approved" | "In Progress" | "Rejected";
type ValidationStatus = "Pending" | "Pass" | "Fail" | "Verified";

type ValidationItem = {
  id: string;
  category: string;
  description: string;
  evidenceName: string;
  approverName: string;
  providerName: string;
  status: ValidationStatus;
};

type ReleaseRecord = {
  id: string;
  releaseName: string;
  version: string;
  environment: string;
  releaseDate: string;
  releaseTime: string;
  owner: string;
  supportDoc: string;
  description: string;
  status: ReleaseStatus;
  validations: ValidationItem[];
};

type Screen = { name: "dashboard" } | { name: "form" } | { name: "detail"; releaseId: string };

const API_BASE_URL = "http://localhost:8080/api";

const initialReleases: ReleaseRecord[] = [
  {
    id: "rel-1",
    releaseName: "PLL-Auth-Update",
    version: "2026.05.PROD",
    environment: "Production",
    releaseDate: "2026-05-17",
    releaseTime: "21:30",
    owner: "Sara K.",
    supportDoc: "Auth release support doc",
    description: "Post-production validation for authentication timeout and login reliability update.",
    status: "Pending",
    validations: [
      {
        id: "val-1",
        category: "Smoke Test",
        description: "Validate login, logout, and session timeout flow.",
        evidenceName: "auth-smoke-results.pdf",
        approverName: "Ravi M.",
        providerName: "QA Team",
        status: "Pending"
      }
    ]
  },
  {
    id: "rel-2",
    releaseName: "PLL-Rate-Limit",
    version: "v1.12.0",
    environment: "Production",
    releaseDate: "2026-05-12",
    releaseTime: "18:15",
    owner: "DevOps Team",
    supportDoc: "Gateway runbook",
    description: "Rate limit policy rollout for API gateway services.",
    status: "Approved",
    validations: [
      {
        id: "val-2",
        category: "Regression",
        description: "Confirm existing customer APIs continue to respond within SLA.",
        evidenceName: "gateway-regression.xlsx",
        approverName: "Anika R.",
        providerName: "Platform QA",
        status: "Verified"
      }
    ]
  },
  {
    id: "rel-3",
    releaseName: "PLL-DB-Migration",
    version: "v3.0.0-beta",
    environment: "Canary",
    releaseDate: "2026-05-20",
    releaseTime: "09:00",
    owner: "Mike L.",
    supportDoc: "Migration checklist",
    description: "Canary validation for customer profile schema migration.",
    status: "In Progress",
    validations: [
      {
        id: "val-3",
        category: "Data Validation",
        description: "Verify migrated row counts and customer profile reads.",
        evidenceName: "migration-counts.png",
        approverName: "Nisha P.",
        providerName: "DBA Team",
        status: "Pass"
      }
    ]
  }
];

function emptyValidation(): ValidationItem {
  return {
    id: crypto.randomUUID(),
    category: "",
    description: "",
    evidenceName: "",
    approverName: "",
    providerName: "",
    status: "Pending"
  };
}

function App() {
  const [screen, setScreen] = useState<Screen>({ name: "dashboard" });
  const [query, setQuery] = useState("");
  const [releases, setReleases] = useState<ReleaseRecord[]>(initialReleases);

  useEffect(() => {
    fetch(`${API_BASE_URL}/releases`)
      .then((response) => (response.ok ? response.json() : Promise.reject()))
      .then((data) => setReleases(data.map(mapReleaseFromApi)))
      .catch(() => setReleases(initialReleases));
  }, []);

  const selectedRelease =
    screen.name === "detail" ? releases.find((release) => release.id === screen.releaseId) : undefined;

  const filteredReleases = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return releases;

    return releases.filter((release) =>
      [
        release.releaseName,
        release.version,
        release.environment,
        release.owner,
        release.status,
        release.description,
        release.supportDoc
      ]
        .join(" ")
        .toLowerCase()
        .includes(normalized)
    );
  }, [query, releases]);

  const saveRelease = (release: ReleaseRecord) => {
    fetch(`${API_BASE_URL}/releases`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(mapReleaseToApi(release))
    })
      .then((response) => (response.ok ? response.json() : Promise.reject()))
      .then((data) => {
        setReleases((current) => [mapReleaseFromApi(data), ...current]);
        setScreen({ name: "dashboard" });
      })
      .catch(() => {
        setReleases((current) => [release, ...current]);
        setScreen({ name: "dashboard" });
      });
  };

  return (
    <main>
      {screen.name === "dashboard" && (
        <Dashboard
          query={query}
          releases={filteredReleases}
          allReleases={releases}
          onQueryChange={setQuery}
          onNewRelease={() => setScreen({ name: "form" })}
          onOpenRelease={(releaseId) => setScreen({ name: "detail", releaseId })}
        />
      )}

      {screen.name === "form" && (
        <ReleaseForm onCancel={() => setScreen({ name: "dashboard" })} onSubmit={saveRelease} />
      )}

      {screen.name === "detail" && selectedRelease && (
        <ReleaseDetail release={selectedRelease} onClose={() => setScreen({ name: "dashboard" })} />
      )}
    </main>
  );
}

function Dashboard({
  query,
  releases,
  allReleases,
  onQueryChange,
  onNewRelease,
  onOpenRelease
}: {
  query: string;
  releases: ReleaseRecord[];
  allReleases: ReleaseRecord[];
  onQueryChange: (value: string) => void;
  onNewRelease: () => void;
  onOpenRelease: (releaseId: string) => void;
}) {
  const approved = allReleases.filter((release) => release.status === "Approved").length;
  const pending = allReleases.filter((release) => release.status === "Pending").length;
  const inProgress = allReleases.filter((release) => release.status === "In Progress").length;

  return (
    <div className="page">
      <header className="topbar">
        <div>
          <p className="eyebrow">Enterprise Release Management</p>
          <h1>Release Tracker Dashboard</h1>
        </div>
        <label className="searchBox">
          <Search size={20} />
          <input
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder="Search releases, owners, status..."
          />
        </label>
        <div className="profileArea">
          <Bell size={22} />
          <div className="avatar">P</div>
          <div>
            <strong>Param</strong>
            <span>Product Owner</span>
          </div>
        </div>
      </header>

      <section className="contentGrid">
        <div className="leftRail">
          <div className="metricGrid">
            <Metric title="Total Releases" value={allReleases.length.toString()} />
            <Metric title="Approved" value={approved.toString()} />
            <Metric title="Pending Reviews" value={pending.toString()} />
            <Metric title="In Progress" value={inProgress.toString()} />
          </div>

          <section className="panel">
            <div className="panelHeader">
              <div>
                <h2>Release Listings</h2>
                <p>Manual release validation records collected from product and QA teams.</p>
              </div>
              <button className="primaryButton" onClick={onNewRelease}>
                <Plus size={18} />
                New Release
              </button>
            </div>

            <div className="table">
              <div className="tableRow tableHead">
                <span>Release</span>
                <span>Environment</span>
                <span>Date & Time</span>
                <span>Owner</span>
                <span>Status</span>
                <span>Action</span>
              </div>
              {releases.map((release) => (
                <button className="tableRow releaseRow" key={release.id} onClick={() => onOpenRelease(release.id)}>
                  <span>
                    <strong>{release.releaseName}</strong>
                    <small>{release.version}</small>
                  </span>
                  <span>{release.environment}</span>
                  <span>
                    {formatDate(release.releaseDate)}
                    <small>{release.releaseTime}</small>
                  </span>
                  <span>{release.owner}</span>
                  <span>
                    <StatusBadge status={release.status} />
                  </span>
                  <span className="reviewAction">
                    <Eye size={17} />
                    Review
                  </span>
                </button>
              ))}
            </div>
          </section>
        </div>

        <aside className="rightRail">
          <section className="panel compactPanel">
            <div className="panelHeader inline">
              <h2>Review Queue</h2>
              <button className="softButton" onClick={onNewRelease}>
                <Plus size={16} />
                New
              </button>
            </div>
            {allReleases.slice(0, 3).map((release) => (
              <button className="queueItem" key={release.id} onClick={() => onOpenRelease(release.id)}>
                <span>
                  <strong>{release.releaseName}</strong>
                  <small>
                    {release.environment} · {formatDate(release.releaseDate)}
                  </small>
                </span>
                <StatusBadge status={release.status} />
              </button>
            ))}
          </section>

          <section className="panel compactPanel">
            <h2>Recent Activity</h2>
            <Activity icon={<FileText size={18} />} text="Evidence updated for PLL-DB-Migration" time="2h ago" />
            <Activity icon={<ShieldCheck size={18} />} text="PLL approved: PLL-Rate-Limit" time="8h ago" />
            <Activity icon={<CheckCircle2 size={18} />} text="Release validation completed" time="1d ago" />
          </section>
        </aside>
      </section>
    </div>
  );
}

function ReleaseForm({ onCancel, onSubmit }: { onCancel: () => void; onSubmit: (release: ReleaseRecord) => void }) {
  const [release, setRelease] = useState<ReleaseRecord>({
    id: crypto.randomUUID(),
    releaseName: "",
    version: "",
    environment: "Staging",
    releaseDate: "",
    releaseTime: "",
    owner: "",
    supportDoc: "",
    description: "",
    status: "Pending",
    validations: [emptyValidation()]
  });

  const updateValidation = (id: string, patch: Partial<ValidationItem>) => {
    setRelease((current) => ({
      ...current,
      validations: current.validations.map((item) => (item.id === id ? { ...item, ...patch } : item))
    }));
  };

  const removeValidation = (id: string) => {
    setRelease((current) => ({
      ...current,
      validations: current.validations.length === 1 ? current.validations : current.validations.filter((item) => item.id !== id)
    }));
  };

  return (
    <form
      className="page formPage"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit(release);
      }}
    >
      <header className="formHeader">
        <button type="button" className="iconButton" onClick={onCancel} aria-label="Back to dashboard">
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1>Release Validation Form</h1>
          <p>Capture release details, post-production checks, evidence, ownership, and approval status.</p>
        </div>
      </header>

      <section className="panel formPanel">
        <h2>Release Details</h2>
        <div className="formGrid">
          <Field label="Release Name">
            <input required value={release.releaseName} onChange={(event) => setRelease({ ...release, releaseName: event.target.value })} placeholder="PLL-Auth-Update" />
          </Field>
          <Field label="Version">
            <input required value={release.version} onChange={(event) => setRelease({ ...release, version: event.target.value })} placeholder="2026.05.PROD" />
          </Field>
          <Field label="Environment">
            <select value={release.environment} onChange={(event) => setRelease({ ...release, environment: event.target.value })}>
              <option>Development</option>
              <option>Staging</option>
              <option>Canary</option>
              <option>Production</option>
            </select>
          </Field>
          <Field label="Release Date">
            <input required value={release.releaseDate} onChange={(event) => setRelease({ ...release, releaseDate: event.target.value })} placeholder="2026-05-23" />
          </Field>
          <Field label="Release Time">
            <input required value={release.releaseTime} onChange={(event) => setRelease({ ...release, releaseTime: event.target.value })} placeholder="14:30" />
          </Field>
          <Field label="Owner">
            <input required value={release.owner} onChange={(event) => setRelease({ ...release, owner: event.target.value })} placeholder="Product Owner" />
          </Field>
          <Field label="Support Document">
            <input value={release.supportDoc} onChange={(event) => setRelease({ ...release, supportDoc: event.target.value })} placeholder="Document name or link" />
          </Field>
          <Field label="Overall Status">
            <select value={release.status} onChange={(event) => setRelease({ ...release, status: event.target.value as ReleaseStatus })}>
              <option>Pending</option>
              <option>In Progress</option>
              <option>Approved</option>
              <option>Rejected</option>
            </select>
          </Field>
        </div>
        <Field label="Description">
          <textarea required value={release.description} onChange={(event) => setRelease({ ...release, description: event.target.value })} placeholder="Short post-production release summary" />
        </Field>
      </section>

      <section className="panel formPanel">
        <div className="panelHeader">
          <div>
            <h2>Validation Checklist</h2>
            <p>Add validation category, evidence name, responsible people, and current status.</p>
          </div>
          <button type="button" className="primaryButton" onClick={() => setRelease({ ...release, validations: [...release.validations, emptyValidation()] })}>
            <Plus size={18} />
            Add Row
          </button>
        </div>

        <div className="validationList">
          {release.validations.map((item) => (
            <div className="validationRow" key={item.id}>
              <Field label="Category">
                <input required value={item.category} onChange={(event) => updateValidation(item.id, { category: event.target.value })} placeholder="Smoke Test" />
              </Field>
              <Field label="Description">
                <input required value={item.description} onChange={(event) => updateValidation(item.id, { description: event.target.value })} placeholder="What was validated?" />
              </Field>
              <Field label="Evidence Name">
                <input value={item.evidenceName} onChange={(event) => updateValidation(item.id, { evidenceName: event.target.value })} placeholder="file.pdf / link" />
              </Field>
              <Field label="Provider Name">
                <input value={item.providerName} onChange={(event) => updateValidation(item.id, { providerName: event.target.value })} placeholder="Name or team" />
              </Field>
              <Field label="Approver Name">
                <input value={item.approverName} onChange={(event) => updateValidation(item.id, { approverName: event.target.value })} placeholder="Approver" />
              </Field>
              <Field label="Status">
                <select value={item.status} onChange={(event) => updateValidation(item.id, { status: event.target.value as ValidationStatus })}>
                  <option>Pending</option>
                  <option>Pass</option>
                  <option>Fail</option>
                  <option>Verified</option>
                </select>
              </Field>
              <button type="button" className="deleteButton" onClick={() => removeValidation(item.id)} aria-label="Delete row">
                <Trash2 size={18} />
              </button>
            </div>
          ))}
        </div>
      </section>

      <footer className="formActions">
        <button type="button" className="secondaryButton" onClick={onCancel}>Cancel</button>
        <button className="primaryButton largeButton" type="submit">Submit Release</button>
      </footer>
    </form>
  );
}

function ReleaseDetail({ release, onClose }: { release: ReleaseRecord; onClose: () => void }) {
  return (
    <div className="page detailPage">
      <header className="detailHeader">
        <button className="iconButton" onClick={onClose} aria-label="Close detail">
          <ArrowLeft size={20} />
        </button>
        <div>
          <p className="eyebrow">Release Detail</p>
          <h1>{release.releaseName}</h1>
          <p>{release.description}</p>
        </div>
        <StatusBadge status={release.status} />
      </header>

      <section className="detailGrid">
        <InfoCard label="Version" value={release.version} />
        <InfoCard label="Environment" value={release.environment} />
        <InfoCard label="Release Date" value={formatDate(release.releaseDate)} />
        <InfoCard label="Release Time" value={release.releaseTime} />
        <InfoCard label="Owner" value={release.owner} />
        <InfoCard label="Support Doc" value={release.supportDoc || "Not provided"} />
      </section>

      <section className="panel">
        <div className="panelHeader">
          <div>
            <h2>Validation Information</h2>
            <p>Category, evidence, provider, approver, and current validation status.</p>
          </div>
          <button className="secondaryButton" onClick={onClose}>Close</button>
        </div>

        <div className="table detailTable">
          <div className="tableRow tableHead">
            <span>Category</span>
            <span>Description</span>
            <span>Evidence Name</span>
            <span>Provider Name</span>
            <span>Approver Name</span>
            <span>Status</span>
          </div>
          {release.validations.map((item) => (
            <div className="tableRow" key={item.id}>
              <span>{item.category}</span>
              <span>{item.description}</span>
              <span>{item.evidenceName || "Not uploaded"}</span>
              <span>{item.providerName || "Not assigned"}</span>
              <span>{item.approverName || "Not assigned"}</span>
              <span><ValidationBadge status={item.status} /></span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function Metric({ title, value }: { title: string; value: string }) {
  return (
    <article className="metric">
      <span>{title}</span>
      <strong>{value}</strong>
    </article>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
    </label>
  );
}

function InfoCard({ label, value }: { label: string; value: string }) {
  return (
    <article className="infoCard">
      <span>{label}</span>
      <strong>{value}</strong>
    </article>
  );
}

function Activity({ icon, text, time }: { icon: React.ReactNode; text: string; time: string }) {
  return (
    <div className="activity">
      <span>{icon}</span>
      <div>
        <strong>{text}</strong>
        <small>{time}</small>
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: ReleaseStatus }) {
  return <span className={`badge ${status.toLowerCase().replace(" ", "-")}`}>{status}</span>;
}

function ValidationBadge({ status }: { status: ValidationStatus }) {
  const icon = status === "Fail" ? <XCircle size={15} /> : <CheckCircle2 size={15} />;
  return (
    <span className={`badge validation ${status.toLowerCase()}`}>
      {icon}
      {status}
    </span>
  );
}

function formatDate(value: string) {
  if (!value) return "Not scheduled";
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  }).format(new Date(`${value}T00:00:00`));
}

function mapReleaseToApi(release: ReleaseRecord) {
  return {
    releaseName: release.releaseName,
    version: release.version,
    environment: release.environment,
    releaseDate: release.releaseDate,
    releaseTime: release.releaseTime,
    owner: release.owner,
    supportDoc: release.supportDoc,
    description: release.description,
    status: release.status.toUpperCase().replace(" ", "_"),
    validations: release.validations.map((item) => ({
      category: item.category,
      description: item.description,
      evidenceName: item.evidenceName,
      approverName: item.approverName,
      providerName: item.providerName,
      status: item.status.toUpperCase()
    }))
  };
}

function mapReleaseFromApi(data: any): ReleaseRecord {
  return {
    id: data.id,
    releaseName: data.releaseName,
    version: data.version,
    environment: data.environment,
    releaseDate: data.releaseDate,
    releaseTime: String(data.releaseTime || "").slice(0, 5),
    owner: data.owner,
    supportDoc: data.supportDoc || "",
    description: data.description,
    status: formatReleaseStatus(data.status),
    validations: (data.validations || []).map((item: any) => ({
      id: item.id,
      category: item.category,
      description: item.description,
      evidenceName: item.evidenceName || "",
      approverName: item.approverName || "",
      providerName: item.providerName || "",
      status: formatValidationStatus(item.status)
    }))
  };
}

function formatReleaseStatus(status: string): ReleaseStatus {
  const normalized = String(status || "PENDING").toUpperCase();
  if (normalized === "APPROVED") return "Approved";
  if (normalized === "IN_PROGRESS") return "In Progress";
  if (normalized === "REJECTED") return "Rejected";
  return "Pending";
}

function formatValidationStatus(status: string): ValidationStatus {
  const normalized = String(status || "PENDING").toUpperCase();
  if (normalized === "PASS") return "Pass";
  if (normalized === "FAIL") return "Fail";
  if (normalized === "VERIFIED") return "Verified";
  return "Pending";
}

createRoot(document.getElementById("root")!).render(<App />);
