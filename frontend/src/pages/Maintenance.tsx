
import { useState } from "react";
import {
  Wrench,
  Plus,
  Search,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Building2,
  X,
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

  const openCount = tickets.filter((t) => t.status === "Open").length;
  const progressCount = tickets.filter(
    (t) => t.status === "In Progress"
  ).length;
  const completedCount = tickets.filter(
    (t) => t.status === "Completed"
  ).length;

  const filteredTickets = tickets.filter((ticket) => {
    const matchesSearch =
      ticket.title.toLowerCase().includes(search.toLowerCase()) ||
      ticket.building.toLowerCase().includes(search.toLowerCase()) ||
      ticket.equipment.toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "All" || ticket.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const createTicket = (event: React.FormEvent<HTMLFormElement>) => {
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
      <div className="maintenance-header">
        <div>
          <span className="maintenance-eyebrow">
            CAMPUS OPERATIONS
          </span>
          <h1>Maintenance Management</h1>
          <p>
            Manage maintenance requests, monitor work progress and
            track campus infrastructure issues.
          </p>
        </div>

        <button
          className="maintenance-create-button"
          onClick={() => setShowForm(true)}
        >
          <Plus size={17} />
          New Ticket
        </button>
      </div>

      <div className="maintenance-demo-notice">
        DEMO DATA — Tickets are stored in frontend state only.
        They are not yet saved to the backend.
      </div>

      <div className="maintenance-stats">
        <div className="maintenance-stat-card">
          <div className="maintenance-stat-icon total">
            <Wrench />
          </div>
          <div>
            <span>Total Tickets</span>
            <h2>{tickets.length}</h2>
          </div>
        </div>

        <div className="maintenance-stat-card">
          <div className="maintenance-stat-icon open">
            <AlertTriangle />
          </div>
          <div>
            <span>Open</span>
            <h2>{openCount}</h2>
          </div>
        </div>

        <div className="maintenance-stat-card">
          <div className="maintenance-stat-icon progress">
            <Clock />
          </div>
          <div>
            <span>In Progress</span>
            <h2>{progressCount}</h2>
          </div>
        </div>

        <div className="maintenance-stat-card">
          <div className="maintenance-stat-icon completed">
            <CheckCircle2 />
          </div>
          <div>
            <span>Completed</span>
            <h2>{completedCount}</h2>
          </div>
        </div>
      </div>

      <div className="maintenance-toolbar">
        <div className="maintenance-search">
          <Search size={17} />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search tickets, buildings or equipment..."
          />
        </div>

        <select
          className="maintenance-filter"
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
        >
          <option value="All">All Statuses</option>
          <option value="Open">Open</option>
          <option value="In Progress">In Progress</option>
          <option value="Completed">Completed</option>
        </select>
      </div>

      <div className="maintenance-table-card">
        <div className="maintenance-table-heading">
          <div>
            <h2>Maintenance Tickets</h2>
            <p>Track and manage campus maintenance requests.</p>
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
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {filteredTickets.map((ticket) => (
                <tr key={ticket.id}>
                  <td><strong>{ticket.title}</strong></td>
                  <td>
                    <span className="maintenance-building">
                      <Building2 size={15} />
                      {ticket.building}
                    </span>
                  </td>
                  <td>{ticket.equipment}</td>
                  <td>
                    <span className={`maintenance-priority ${ticket.priority.toLowerCase()}`}>
                      {ticket.priority}
                    </span>
                  </td>
                  <td>
                    <span className={`maintenance-status ${ticket.status.toLowerCase().replace(" ", "-")}`}>
                      {ticket.status}
                    </span>
                  </td>
                  <td>{ticket.date}</td>
                  <td>
                    <button
                      className="maintenance-view-button"
                      onClick={() => setSelectedTicket(ticket)}
                    >
                      View
                    </button>
                  </td>
                </tr>
              ))}

              {filteredTickets.length === 0 && (
                <tr>
                  <td colSpan={7} className="maintenance-empty">
                    No matching tickets found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showForm && (
        <div className="maintenance-overlay" onClick={() => setShowForm(false)}>
          <form
            className="maintenance-modal"
            onSubmit={createTicket}
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="maintenance-close"
              onClick={() => setShowForm(false)}
            >
              <X />
            </button>

            <h2>Create Maintenance Ticket</h2>
            <p>Enter the details of the maintenance request.</p>

            <label>Issue Title</label>
            <input
              required
              value={formData.title}
              onChange={(event) =>
                setFormData({ ...formData, title: event.target.value })
              }
              placeholder="Enter issue title"
            />

            <label>Building</label>
            <input
              required
              value={formData.building}
              onChange={(event) =>
                setFormData({ ...formData, building: event.target.value })
              }
              placeholder="Enter building name"
            />

            <label>Equipment</label>
            <input
              required
              value={formData.equipment}
              onChange={(event) =>
                setFormData({ ...formData, equipment: event.target.value })
              }
              placeholder="Enter equipment name"
            />

            <label>Priority</label>
            <select
              value={formData.priority}
              onChange={(event) =>
                setFormData({
                  ...formData,
                  priority: event.target.value as Ticket["priority"],
                })
              }
            >
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>

            <label>Description</label>
            <textarea
              required
              value={formData.description}
              onChange={(event) =>
                setFormData({ ...formData, description: event.target.value })
              }
              placeholder="Describe the issue..."
              rows={3}
            />

            <button type="submit" className="maintenance-submit">
              Create Ticket
            </button>
          </form>
        </div>
      )}

      {selectedTicket && (
        <div className="maintenance-overlay" onClick={() => setSelectedTicket(null)}>
          <div
            className="maintenance-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              className="maintenance-close"
              onClick={() => setSelectedTicket(null)}
            >
              <X />
            </button>

            <span className="maintenance-eyebrow">TICKET DETAILS</span>
            <h2>{selectedTicket.title}</h2>
            <p>{selectedTicket.description}</p>

            <div className="maintenance-detail-row">
              <span>Building</span>
              <strong>{selectedTicket.building}</strong>
            </div>

            <div className="maintenance-detail-row">
              <span>Equipment</span>
              <strong>{selectedTicket.equipment}</strong>
            </div>

            <div className="maintenance-detail-row">
              <span>Priority</span>
              <strong>{selectedTicket.priority}</strong>
            </div>

            <div className="maintenance-detail-row">
              <span>Status</span>
              <strong>{selectedTicket.status}</strong>
            </div>

            <label className="maintenance-status-label">
              Update Ticket Status
            </label>

            <select
              className="maintenance-status-select"
              value={selectedTicket.status}
              onChange={(event) =>
                updateStatus(
                  selectedTicket.id,
                  event.target.value as Ticket["status"]
                )
              }
            >
              <option value="Open">Open</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
            </select>
          </div>
        </div>
      )}
    </div>
  );
}

export default Maintenance;
