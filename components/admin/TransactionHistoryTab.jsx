import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { format } from "date-fns";
import { Clock, CheckCircle2, XCircle, AlertTriangle, Edit2, FileText, ArrowRightLeft } from "lucide-react";

const actionConfig = {
  status_change:     { icon: ArrowRightLeft, color: "text-blue-400",   bg: "bg-blue-500/10"   },
  approval:          { icon: CheckCircle2,   color: "text-green-400",  bg: "bg-green-500/10"  },
  rejection:         { icon: XCircle,        color: "text-red-400",    bg: "bg-red-500/10"    },
  flagged:           { icon: AlertTriangle,  color: "text-yellow-400", bg: "bg-yellow-500/10" },
  balance_correction:{ icon: Edit2,          color: "text-primary",    bg: "bg-primary/10"    },
  note_added:        { icon: FileText,       color: "text-purple-400", bg: "bg-purple-500/10" },
  manual_edit:       { icon: Edit2,          color: "text-orange-400", bg: "bg-orange-500/10" },
};

export default function TransactionHistoryTab({ transactionId }) {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!transactionId) return;
    base44.entities.AuditLog
      .filter({ entity_id: transactionId }, "-created_date", 50)
      .then(data => { setLogs(data); setLoading(false); });
  }, [transactionId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="w-6 h-6 border-3 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (logs.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <Clock className="w-8 h-8 mx-auto mb-2 opacity-30" />
        <p className="text-sm">No audit history yet.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {logs.map((log, i) => {
        const cfg = actionConfig[log.action] || actionConfig.manual_edit;
        const Icon = cfg.icon;
        return (
          <div key={log.id} className="flex gap-3">
            {/* Timeline line */}
            <div className="flex flex-col items-center">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${cfg.bg}`}>
                <Icon className={`w-4 h-4 ${cfg.color}`} />
              </div>
              {i < logs.length - 1 && <div className="w-px flex-1 bg-border mt-1" />}
            </div>
            {/* Content */}
            <div className="pb-4 flex-1">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-medium capitalize">
                    {log.action.replace(/_/g, " ")}
                    {log.field_changed && <span className="text-muted-foreground font-normal"> — {log.field_changed}</span>}
                  </p>
                  {log.old_value && log.new_value && (
                    <p className="text-xs text-muted-foreground mt-0.5">
                      <span className="line-through opacity-60">{log.old_value}</span>
                      {" → "}
                      <span className="text-foreground font-medium">{log.new_value}</span>
                    </p>
                  )}
                  {log.notes && <p className="text-xs text-muted-foreground mt-1 italic">"{log.notes}"</p>}
                  <p className="text-xs text-muted-foreground mt-1">
                    by <span className="text-foreground">{log.performed_by}</span>
                    {log.performed_by_role && <span className="ml-1 text-primary">({log.performed_by_role})</span>}
                  </p>
                </div>
                <span className="text-[10px] text-muted-foreground whitespace-nowrap">
                  {format(new Date(log.created_date), "MMM dd, HH:mm")}
                </span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}