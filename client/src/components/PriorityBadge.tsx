import { Badge } from "@/components/ui/badge";

type Priority = "high" | "medium" | "low";

interface PriorityBadgeProps {
  priority: Priority;
}

const priorityConfig = {
  high: {
    label: "High",
    className: "bg-destructive/10 text-destructive border-destructive/20",
  },
  medium: {
    label: "Medium",
    className: "bg-chart-4/10 text-chart-4 border-chart-4/20",
  },
  low: {
    label: "Low",
    className: "bg-chart-2/10 text-chart-2 border-chart-2/20",
  },
};

export function PriorityBadge({ priority }: PriorityBadgeProps) {
  const config = priorityConfig[priority];
  
  return (
    <Badge 
      variant="outline" 
      className={`${config.className} text-xs`}
      data-testid={`badge-priority-${priority}`}
    >
      {config.label}
    </Badge>
  );
}
