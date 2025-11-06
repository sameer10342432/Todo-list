import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Plus, ChevronDown, ChevronUp, Trash2 } from "lucide-react";
import { type Task } from "./TaskItem";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";

interface SubtaskListProps {
  parentTaskId: string;
  subtasks: Task[];
  onAddSubtask: (parentTaskId: string, title: string) => void;
  onToggleSubtask: (id: string) => void;
  onDeleteSubtask: (id: string) => void;
}

export function SubtaskList({
  parentTaskId,
  subtasks,
  onAddSubtask,
  onToggleSubtask,
  onDeleteSubtask,
}: SubtaskListProps) {
  const [isOpen, setIsOpen] = useState(subtasks.length > 0);
  const [newSubtaskTitle, setNewSubtaskTitle] = useState("");

  const handleAddSubtask = () => {
    if (newSubtaskTitle.trim()) {
      onAddSubtask(parentTaskId, newSubtaskTitle.trim());
      setNewSubtaskTitle("");
    }
  };

  const completedCount = subtasks.filter(st => st.completed).length;
  const totalCount = subtasks.length;

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen} className="mt-3">
      <div className="space-y-2">
        <CollapsibleTrigger asChild>
          <Button 
            variant="ghost" 
            size="sm" 
            className="gap-2 p-0 h-auto font-normal text-muted-foreground hover:text-foreground"
            data-testid={`button-toggle-subtasks-${parentTaskId}`}
          >
            {isOpen ? (
              <ChevronUp className="h-3 w-3" />
            ) : (
              <ChevronDown className="h-3 w-3" />
            )}
            <span className="text-xs">
              Subtasks {totalCount > 0 && `(${completedCount}/${totalCount})`}
            </span>
          </Button>
        </CollapsibleTrigger>

        <CollapsibleContent className="space-y-2">
          <div className="pl-4 space-y-2">
            {subtasks.map((subtask) => (
              <div
                key={subtask.id}
                className="flex items-center gap-2 group"
                data-testid={`subtask-item-${subtask.id}`}
              >
                <Checkbox
                  checked={subtask.completed}
                  onCheckedChange={() => onToggleSubtask(subtask.id)}
                  className="h-4 w-4"
                  data-testid={`checkbox-subtask-${subtask.id}`}
                />
                <span
                  className={`text-sm flex-1 ${
                    subtask.completed
                      ? "line-through text-muted-foreground"
                      : ""
                  }`}
                >
                  {subtask.title}
                </span>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6 opacity-0 group-hover:opacity-100"
                  onClick={() => onDeleteSubtask(subtask.id)}
                  data-testid={`button-delete-subtask-${subtask.id}`}
                >
                  <Trash2 className="h-3 w-3" />
                </Button>
              </div>
            ))}

            <div className="flex gap-2">
              <Input
                placeholder="Add subtask..."
                value={newSubtaskTitle}
                onChange={(e) => setNewSubtaskTitle(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddSubtask();
                  }
                }}
                className="h-8 text-sm"
                data-testid={`input-new-subtask-${parentTaskId}`}
              />
              <Button
                size="sm"
                variant="ghost"
                className="h-8 w-8 p-0"
                onClick={handleAddSubtask}
                data-testid={`button-add-subtask-${parentTaskId}`}
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CollapsibleContent>
      </div>
    </Collapsible>
  );
}
