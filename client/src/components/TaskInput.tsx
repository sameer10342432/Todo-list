import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card } from "@/components/ui/card";
import { Plus, ChevronDown, ChevronUp, Calendar, Sparkles } from "lucide-react";
import { format } from "date-fns";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { parseNaturalLanguage } from "@/lib/nlp-parser";
import { Badge } from "@/components/ui/badge";

interface TaskInputProps {
  onAddTask: (task: {
    title: string;
    description: string;
    priority: string;
    category: string;
    dueDate: Date | null;
  }) => void;
  categories: string[];
}

export function TaskInput({ onAddTask, categories }: TaskInputProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("medium");
  const [category, setCategory] = useState("");
  const [dueDate, setDueDate] = useState<Date | null>(null);
  const [expanded, setExpanded] = useState(false);
  const [aiParsed, setAiParsed] = useState(false);
  const [rawInput, setRawInput] = useState("");

  useEffect(() => {
    if (rawInput.trim().length > 3) {
      const parsed = parseNaturalLanguage(rawInput);
      
      if (parsed.priority || parsed.category || parsed.dueDate) {
        setAiParsed(true);
        setTitle(parsed.title);
        if (parsed.priority) setPriority(parsed.priority);
        if (parsed.category) setCategory(parsed.category);
        if (parsed.dueDate) setDueDate(parsed.dueDate);
      } else {
        setAiParsed(false);
        setTitle(rawInput);
      }
    } else {
      setAiParsed(false);
      setTitle(rawInput);
    }
  }, [rawInput]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    onAddTask({
      title: title.trim(),
      description: description.trim(),
      priority,
      category,
      dueDate,
    });

    setTitle("");
    setRawInput("");
    setDescription("");
    setPriority("medium");
    setCategory("");
    setDueDate(null);
    setExpanded(false);
    setAiParsed(false);
  };

  return (
    <Card className="p-4">
      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="space-y-2">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Input
                placeholder="Try: 'Buy groceries tomorrow at 3pm high priority'"
                value={rawInput}
                onChange={(e) => setRawInput(e.target.value)}
                onFocus={() => setExpanded(true)}
                className="flex-1"
                data-testid="input-task-title"
              />
              {aiParsed && (
                <Badge 
                  variant="secondary" 
                  className="absolute right-2 top-1/2 -translate-y-1/2 gap-1 bg-primary/10 text-primary"
                >
                  <Sparkles className="h-3 w-3" />
                  AI Parsed
                </Badge>
              )}
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => setExpanded(!expanded)}
              data-testid="button-toggle-details"
            >
              {expanded ? (
                <ChevronUp className="h-4 w-4" />
              ) : (
                <ChevronDown className="h-4 w-4" />
              )}
            </Button>
          </div>
          {aiParsed && title !== rawInput && (
            <div className="text-xs text-muted-foreground px-1">
              Task title: <span className="font-medium text-foreground">{title}</span>
            </div>
          )}
        </div>

        {expanded && (
          <div className="space-y-3">
            <Textarea
              placeholder="Add description (optional)..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="resize-none min-h-20"
              data-testid="input-task-description"
            />

            <div className="flex flex-wrap gap-2">
              <Select value={priority} onValueChange={setPriority}>
                <SelectTrigger className="w-32" data-testid="select-priority">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="high">High Priority</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="low">Low Priority</SelectItem>
                </SelectContent>
              </Select>

              <Input
                placeholder="Category..."
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-40"
                data-testid="input-category"
                list="categories"
              />
              {categories.length > 0 && (
                <datalist id="categories">
                  {categories.map((cat) => (
                    <option key={cat} value={cat} />
                  ))}
                </datalist>
              )}

              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    type="button"
                    variant="outline"
                    className="gap-2"
                    data-testid="button-due-date"
                  >
                    <Calendar className="h-4 w-4" />
                    {dueDate ? format(dueDate, "MMM dd") : "Due date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <CalendarComponent
                    mode="single"
                    selected={dueDate || undefined}
                    onSelect={(date) => setDueDate(date || null)}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
          </div>
        )}

        <Button type="submit" className="w-full gap-2" data-testid="button-add-task">
          <Plus className="h-4 w-4" />
          Add Task
        </Button>
      </form>
    </Card>
  );
}
