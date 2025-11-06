import { Badge } from "@/components/ui/badge";
import { Tag } from "lucide-react";

interface CategoryBadgeProps {
  category: string;
}

export function CategoryBadge({ category }: CategoryBadgeProps) {
  return (
    <Badge 
      variant="outline" 
      className="text-xs gap-1"
      data-testid={`badge-category-${category}`}
    >
      <Tag className="h-3 w-3" />
      {category}
    </Badge>
  );
}
