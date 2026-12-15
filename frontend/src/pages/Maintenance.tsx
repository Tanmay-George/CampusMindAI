import { useState, type FormEvent } from "react";
import AnimatedModal from "../components/AnimatedModal";
import {
  Wrench,
  Plus,
  Search,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Building2,
  X,
  ChevronDown,
} from "lucide-react";
import "./Maintenance.css";

type Ticket = {
  id: number;
  title: string;
  building: string;
  equipment: string;
  priority: "High" | "Medium" | "Low";
  status: "Open" | "In Progress" | "Completed";
  date: string;
  description: string;
};

const initialTickets: Ticket[] = [
  {
    id: 1,
    title: "HVAC performance issue",
    building: "Academic Block",
    equipment: "HVAC System",
    priority: "High",
    status: "Open",
    date: "2026-12-10",
    description: "Cooling equipment requires inspection following unusual energy consumption.",
  },
  {
    id: 2,
    title: "Electrical system inspection",
    building: "Administration Block",
    equipment: "Electrical Panel",
    priority: "High",
    status: "In Progress",
    date: "2026-12-09",
    description: "Electrical consumption requires further technical inspection.",
  },
  {
    id: 3,
    title: "Cooling system maintenance",
    building: "Library",
    equipment: "Cooling Unit",
    priority: "Medium",
    status: "Open",
    date: "2026-12-08",
    description: "Routine inspection of the cooling system is required.",
  },
  {
    id: 4,
    title: "Hot water system check",
    building: "Student Residence",
    equipment: "Water Heater",
    priority: "Low",
    status: "Completed",
    date: "2026-12-07",
    description: "Routine hot water system inspection has been completed.",
  },
];

function Maintenance() {
  const [tickets, setTickets] = useState<Ticket[]>(initialTickets);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [showForm, setShowForm] = useState(false);

  const [formData, setFormData] = useState({
    title: "",
    building: "",
    equipment: "",
    priority: "Medium" as Ticket["priority"],
    description: "",
  });

  const openCount = tickets.filter((ticket) => ticket.status === "Open").length;
  const progressCount = tickets.filter((ticket) => ticket.status === "In Progress").length;
  const completedCount = tickets.filter((ticket) => ticket.status === "Completed").length;

  const filteredTickets = tickets.filter((ticket) => {
    const matchesSearch =
      ticket.title.toLowerCase().includes(search.toLowerCase()) ||
      ticket.building.toLowerCase().includes(search.toLowerCase()) ||
      ticket.equipment.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "All" || ticket.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const createTicket = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const newTicket: Ticket = {
      id: Date.now(),
      ...formData,
      status: "Open",
      date: new Date().toISOString().slice(0, 10),
    };

    setTickets((previous) => [newTicket, ...previous]);
    setFormData({
      title: "",
      building: "",
      equipment: "",
      priority: "Medium",
      description: "",
    });
    setShowForm(false);
  };

  const updateStatus = (id: number, status: Ticket["status"]) => {
    setTickets((previous) =>
      previous.map((ticket) =>
        ticket.id === id ? { ...ticket, status } : ticket
      )
    );

    setSelectedTicket((previous) =>
      previous?.id === id ? { ...previous, status } : previous
    );
  };

  return (
    <div className="maintenance-page">
      <header className="maintenance-header">
        <div>
          <p className="maintenance-eyebrow">CAMPUS OPERATIONS / SERVICE DESK</p>
          <h1>
            Maintenance <em>Management</em>
          </h1>
          <p>
            Organise service requests, follow work in progress and keep campus
            infrastructure moving.
          </p>
        </div>

        <button
          type="button"
          className="maintenance-create-button"
          onClick={() => setShowForm(true)}
        >
          <Plus size={16} aria-hidden="true" />
          New ticket
        </button>
      </header>

      <div className="maintenance-demo-notice" role="note">
        <Wrench size={14} aria-hidden="true" />
        <span>DEMO DATA — Tickets are stored in frontend state only. They are not yet saved to the backend.</span>
      </div>

      <section className="maintenance-stats" aria-label="Ticket status summary">
        <article className="maintenance-stat-card maintenance-stat-total">
          <span className="maintenance-stat-icon total"><Wrench size={17} aria-hidden="true" /></span>
          <div><span>Total tickets</span><h2>{tickets.length}</h2></div>
        </article>
        <article className="maintenance-stat-card maintenance-stat-open">
          <span className="maintenance-stat-icon open"><AlertTriangle size={17} aria-hidden="true" /></span>
          <div><span>Open</span><h2>{openCount}</h2></div>
        </article>
        <article className="maintenance-stat-card maintenance-stat-progress">
          <span className="maintenance-stat-icon progress"><Clock size={17} aria-hidden="true" /></span>
          <div><span>In progress</span><h2>{progressCount}</h2></div>
        </article>
        <article className="maintenance-stat-card maintenance-stat-completed">
          <span className="maintenance-stat-icon completed"><CheckCircle2 size={17} aria-hidden="true" /></span>
          <div><span>Completed</span><h2>{completedCount}</h2></div>
        </article>
      </section>

      <section className="maintenance-queue" aria-labelledby="maintenance-queue-title">
        <div className="maintenance-queue-heading">
          <div>
            <p className="maintenance-eyebrow">WORK ORDER QUEUE</p>
            <h2 id="maintenance-queue-title">Maintenance <em>tickets</em></h2>
            <p>Track priority, ownership context and current status.</p>
          </div>
          <span className="maintenance-queue-count">{filteredTickets.length} shown</span>
        </div>

        <div className="maintenance-toolbar">
          <label className="maintenance-search">
            <Search size={16} aria-hidden="true" />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search tickets, buildings or equipment..."
              aria-label="Search maintenance tickets"
            />
            {search && (
              <button type="button" onClick={() => setSearch("")} aria-label="Clear ticket search">
                <X size={14} aria-hidden="true" />
              </button>
            )}
          </label>

          <label className="maintenance-filter-wrap">
            <span>Status</span>
            <select
              className="maintenance-filter"
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              aria-label="Filter tickets by status"
            >
              <option value="All">All statuses</option>
              <option value="Open">Open</option>
              <option value="In Progress">In progress</option>
              <option value="Completed">Completed</option>
            </select>
            <ChevronDown size={14} aria-hidden="true" />
          </label>
        </div>

        <div className="maintenance-table-card">
          <div className="maintenance-table-heading">
            <div>
              <h3>Service log</h3>
              <p>Campus maintenance requests and work status.</p>
            </div>
            <span>{filteredTickets.length} tickets</span>
          </div>

          <div className="maintenance-table-wrapper">
            <table className="maintenance-table">
              <thead>
                <tr>
                  <th>Ticket</th>
                  <th>Building</th>
                  <th>Equipment</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th><span className="visually-hidden">Action</span></th>
                </tr>
              </thead>
              <tbody>
                {filteredTickets.map((ticket) => (
                  <tr key={ticket.id}>
                    <td><strong>{ticket.title}</strong></td>
                    <td>
                      <span className="maintenance-building">
                        <Building2 size={14} aria-hidden="true" />
                        {ticket.building}
                      </span>
                    </td>
                    <td>{ticket.equipment}</td>
                    <td>
                      <span className={`maintenance-priority ${ticket.priority.toLowerCase()}`}>
                        <span />
                        {ticket.priority}
                      </span>
                    </td>
                    <td>
                      <span className={`maintenance-status ${ticket.status.toLowerCase().replace(" ", "-")}`}>
                        <span />
                        {ticket.status}
                      </span>
                    </td>
                    <td>{ticket.date}</td>
                    <td>
                      <button
                        type="button"
                        className="maintenance-view-button"
                        onClick={() => setSelectedTicket(ticket)}
                        aria-label={`View ticket: ${ticket.title}`}
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))}

                {filteredTickets.length === 0 && (
                  <tr>
                    <td colSpan={7} className="maintenance-empty">
                      <Search size={18} aria-hidden="true" />
                      <strong>No matching tickets</strong>
                      <span>Adjust your search or status filter.</span>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <AnimatedModal
        open={showForm}
        onClose={() => setShowForm(false)}
        ariaLabelledBy="create-ticket-title"
        overlayClassName="maintenance-overlay"
      >
        {showForm && (
          <form className="maintenance-modal maintenance-form" onSubmit={createTicket}>
            <div className="maintenance-modal-heading">
              <div>
                <p className="maintenance-eyebrow">NEW WORK ORDER</p>
                <h2 id="create-ticket-title">Create maintenance ticket</h2>
                <p>Describe the issue and where it needs attention.</p>
              </div>
              <button
                type="button"
                className="maintenance-close"
                onClick={() => setShowForm(false)}
                aria-label="Close new ticket form"
              >
                <X size={16} aria-hidden="true" />
              </button>
            </div>

            <div className="maintenance-form-grid">
              <label htmlFor="ticket-title">Issue title</label>
              <input
                id="ticket-title"
                required
                value={formData.title}
                onChange={(event) => setFormData({ ...formData, title: event.target.value })}
                placeholder="Enter issue title"
              />

              <label htmlFor="ticket-building">Building</label>
              <input
                id="ticket-building"
                required
                value={formData.building}
                onChange={(event) => setFormData({ ...formData, building: event.target.value })}
                placeholder="Enter building name"
              />

              <label htmlFor="ticket-equipment">Equipment</label>
              <input
                id="ticket-equipment"
                required
                value={formData.equipment}
                onChange={(event) => setFormData({ ...formData, equipment: event.target.value })}
                placeholder="Enter equipment name"
              />

              <label htmlFor="ticket-priority">Priority</label>
              <select
                id="ticket-priority"
                value={formData.priority}
                onChange={(event) => setFormData({ ...formData, priority: event.target.value as Ticket["priority"] })}
              >
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>

              <label htmlFor="ticket-description">Description</label>
              <textarea
                id="ticket-description"
                required
                value={formData.description}
                onChange={(event) => setFormData({ ...formData, description: event.target.value })}
                placeholder="Describe the issue..."
                rows={3}
              />
            </div>

            <div className="maintenance-form-actions">
              <button type="button" className="maintenance-cancel" onClick={() => setShowForm(false)}>
                Cancel
              </button>
              <button type="submit" className="maintenance-submit">
                <Plus size={15} aria-hidden="true" />
                Create ticket
              </button>
            </div>
          </form>
        )}
      </AnimatedModal>

      <AnimatedModal
        open={selectedTicket !== null}
        onClose={() => setSelectedTicket(null)}
        ariaLabelledBy="ticket-detail-title"
        overlayClassName="maintenance-overlay"
      >
        {selectedTicket && (
          <section className="maintenance-modal maintenance-ticket-detail">
            <div className="maintenance-modal-heading">
              <div>
                <p className="maintenance-eyebrow">TICKET DETAILS / {selectedTicket.date}</p>
                <h2 id="ticket-detail-title">{selectedTicket.title}</h2>
                <p>{selectedTicket.description}</p>
              </div>
              <button
                type="button"
                className="maintenance-close"
                onClick={() => setSelectedTicket(null)}
                aria-label="Close ticket details"
              >
                <X size={16} aria-hidden="true" />
              </button>
            </div>

            <div className="maintenance-detail-summary">
              <span className={`maintenance-priority ${selectedTicket.priority.toLowerCase()}`}>
                <span />
                {selectedTicket.priority} priority
              </span>
              <span className={`maintenance-status ${selectedTicket.status.toLowerCase().replace(" ", "-")}`}>
                <span />
                {selectedTicket.status}
              </span>
            </div>

            <div className="maintenance-detail-row">
              <span>Building</span>
              <strong>{selectedTicket.building}</strong>
            </div>
            <div className="maintenance-detail-row">
              <span>Equipment</span>
              <strong>{selectedTicket.equipment}</strong>
            </div>

            <label className="maintenance-status-label" htmlFor="ticket-status-update">
              Update ticket status
            </label>
            <select
              id="ticket-status-update"
              className="maintenance-status-select"
              value={selectedTicket.status}
              onChange={(event) => updateStatus(selectedTicket.id, event.target.value as Ticket["status"])}
            >
              <option value="Open">Open</option>
              <option value="In Progress">In progress</option>
              <option value="Completed">Completed</option>
            </select>
          </section>
        )}
      </AnimatedModal>
    </div>
  );
}

export default Maintenance;
