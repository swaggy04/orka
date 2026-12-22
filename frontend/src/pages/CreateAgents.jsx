import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Bot,
  Calculator,
  CalendarDays,
  Check,
  FileText,
  Globe,
  LoaderCircle,
  Mail,
  Terminal,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { createAgent } from "@/features/agent";

// Dummy tools for now — replace this list when real tools are ready.
const DUMMY_TOOLS = [
  { id: "web-search", name: "Web Search", icon: Globe },
  { id: "calculator", name: "Calculator", icon: Calculator },
  { id: "send-email", name: "Send Email", icon: Mail },
  { id: "calendar", name: "Calendar", icon: CalendarDays },
  { id: "read-files", name: "Read Files", icon: FileText },
  { id: "code-runner", name: "Code Runner", icon: Terminal },
];

const inputClass =
  "h-11 rounded-xl border-white/10 bg-white/[0.04] px-3.5 text-sm text-white placeholder:text-zinc-500 focus-visible:border-white/25 focus-visible:ring-white/10 aria-invalid:border-red-400/50 aria-invalid:ring-red-400/20";

const textareaClass =
  "min-h-28 rounded-xl border-white/10 bg-white/[0.04] px-3.5 py-3 text-sm text-white placeholder:text-zinc-500 focus-visible:border-white/25 focus-visible:ring-white/10 aria-invalid:border-red-400/50 aria-invalid:ring-red-400/20";

const CreateAgents = () => {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [instructions, setInstructions] = useState("");
  const [knowledgeBase, setKnowledgeBase] = useState("");
  const [tools, setTools] = useState([]);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const toggleTool = (toolName) => {
    if (tools.includes(toolName)) {
      setTools(tools.filter((t) => t !== toolName));
    } else {
      setTools([...tools, toolName]);
    }
  };

  const validate = () => {
    const nextErrors = {};
    if (!name.trim()) nextErrors.name = "Give your agent a name.";
    if (!knowledgeBase.trim()) nextErrors.knowledgeBase = "Add a knowledge base.";
    if (!instructions.trim()) nextErrors.instructions = "Add instructions for your agent.";
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleCreateAgent = async (e) => {
    e.preventDefault();
    setServerError("");
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      const data = await createAgent({
        name: name.trim(),
        instructions: instructions.trim(),
        knowledgeBase: knowledgeBase.trim(),
        tools,
      });
      if (!data) {
        setServerError("Could not create the agent. Please try again.");
        return;
      }
      navigate("/agents");
    } catch (error) {
      console.log(error);
      setServerError("Could not create the agent. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="relative flex h-dvh flex-col overflow-hidden bg-[radial-gradient(ellipse_70%_50%_at_50%_0%,#111113_0%,#070708_55%,#000000_100%)] text-white">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_50%,rgba(0,0,0,0.35)_100%)]"
      />
      <div className="relative z-10 flex min-h-0 flex-1 flex-col">
        <header className="z-30 flex h-16 shrink-0 items-center justify-between px-4 sm:px-6">
          <Link to={"/"} className="flex items-center gap-2.5 text-white">
            <span className="text-xl font-semibold tracking-tight">Orka</span>
          </Link>

          <Button
            type="button"
            variant="outline"
            onClick={() => navigate("/")}
            className="gap-2 rounded-xl border border-white/10 bg-white/[0.05] text-zinc-300 hover:bg-white/10 hover:text-white"
          >
            <ArrowLeft size={16} />
            Back to chat
          </Button>
        </header>

        <main className="relative flex-1 overflow-y-auto px-4 py-10 sm:px-6">
          <div className="mx-auto w-full max-w-2xl">
            <div className="flex size-14 items-center justify-center rounded-2xl bg-white text-zinc-900 shadow-sm">
              <Bot size={36} />
            </div>
            <h1 className="mt-6 text-4xl font-semibold tracking-tight">Create an agent</h1>
            <p className="mt-2 text-m text-zinc-400">Configure your AI agent and define what it can do.</p>

            <form className="mt-10" onSubmit={handleCreateAgent} noValidate>
              <FieldGroup className="gap-6">
                <Field data-invalid={!!errors.name}>
                  <FieldLabel htmlFor="agent-name" className="text-zinc-200">
                    Agent name
                  </FieldLabel>
                  <Input
                    id="agent-name"
                    name="name"
                    placeholder="e.g. Customer Support Agent"
                    autoComplete="off"
                    className={inputClass}
                    onChange={(e) => setName(e.target.value)}
                    value={name}
                    aria-invalid={!!errors.name}
                  />
                  <FieldDescription className="text-zinc-500">A short name to recognise your agent.</FieldDescription>
                  <FieldError className="text-red-400">{errors.name}</FieldError>
                </Field>

                <Field data-invalid={!!errors.knowledgeBase}>
                  <FieldLabel htmlFor="agent-knowledge-base" className="text-zinc-200">
                    Knowledge base
                  </FieldLabel>
                  <Textarea
                    onChange={(e) => setKnowledgeBase(e.target.value)}
                    value={knowledgeBase}
                    id="agent-knowledge-base"
                    name="knowledgeBase"
                    placeholder="Paste text, docs, or a URL your agent should know about..."
                    className={textareaClass}
                    aria-invalid={!!errors.knowledgeBase}
                  />
                  <FieldDescription className="text-zinc-500">
                    The information your agent uses to answer questions.
                  </FieldDescription>
                  <FieldError className="text-red-400">{errors.knowledgeBase}</FieldError>
                </Field>

                <Field data-invalid={!!errors.instructions}>
                  <FieldLabel htmlFor="agent-instructions" className="text-zinc-200">
                    Instructions
                  </FieldLabel>
                  <Textarea
                    id="agent-instructions"
                    name="instructions"
                    placeholder="You are a helpful assistant that..."
                    className={`${textareaClass} min-h-36`}
                    onChange={(e) => setInstructions(e.target.value)}
                    value={instructions}
                    aria-invalid={!!errors.instructions}
                  />
                  <FieldDescription className="text-zinc-500">
                    Tell your agent how to behave and what to do.
                  </FieldDescription>
                  <FieldError className="text-red-400">{errors.instructions}</FieldError>
                </Field>

                <Field>
                  <FieldLabel className="text-zinc-200">Tools</FieldLabel>
                  <FieldDescription className="-mt-1 text-zinc-500">
                    Pick the tools your agent can use. These are placeholder tools for now.
                  </FieldDescription>

                  <div role="group" aria-label="Tools" className="mt-1 grid gap-2.5 sm:grid-cols-2">
                    {DUMMY_TOOLS.map(({ id, name: toolName, icon: Icon }) => {
                      const selected = tools.includes(toolName);
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() => toggleTool(toolName)}
                          className={`flex items-center gap-3 rounded-xl border px-3.5 py-3 text-left text-sm transition-colors outline-none focus-visible:ring-3 focus-visible:ring-white/20 ${
                            selected
                              ? "border-white/25 bg-white/10 text-white"
                              : "border-white/10 bg-white/[0.03] text-zinc-300 hover:border-white/15 hover:bg-white/[0.06]"
                          }`}
                        >
                          <Icon size={18} className={selected ? "text-white" : "text-zinc-400"} />
                          <span className="flex-1 font-medium">{toolName}</span>
                          {selected && <Check size={16} className="text-white" />}
                        </button>
                      );
                    })}
                  </div>
                </Field>

                {serverError && (
                  <p role="alert" className="text-sm text-red-400">
                    {serverError}
                  </p>
                )}

                <div className="flex items-center justify-end gap-3 pt-2">
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => navigate("/")}
                    className="rounded-xl text-zinc-300 hover:bg-white/10 hover:text-white"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={isSubmitting}
                    className="gap-2 rounded-xl bg-white px-4 text-zinc-900 hover:bg-zinc-200"
                  >
                    {isSubmitting && <LoaderCircle size={16} className="animate-spin" />}
                    {isSubmitting ? "Creating..." : "Create agent"}
                  </Button>
                </div>
              </FieldGroup>
            </form>
          </div>
        </main>
      </div>
    </div>
  );
};

export default CreateAgents;
