import { useState } from "react";
import { useListCharacters, useCreateCharacter, useDeleteCharacter, useListFruits, useListCostumes } from "@workspace/api-client-react";
import { getListCharactersQueryKey, getListFruitsQueryKey, getListCostumesQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

type CharacterForm = {
  name: string;
  nameMm: string;
  fruit: string;
  costume: string;
  personality: string;
  promptDescription: string;
  referenceImageUrl: string;
};

const emptyForm: CharacterForm = {
  name: "",
  nameMm: "",
  fruit: "",
  costume: "",
  personality: "",
  promptDescription: "",
  referenceImageUrl: "",
};

export default function CharactersPage() {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<CharacterForm>(emptyForm);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: characters, isLoading } = useListCharacters({ query: { queryKey: getListCharactersQueryKey() } });
  const { data: fruits } = useListFruits({ query: { queryKey: getListFruitsQueryKey() } });
  const { data: costumes } = useListCostumes({ query: { queryKey: getListCostumesQueryKey() } });
  const createCharacter = useCreateCharacter();
  const deleteCharacter = useDeleteCharacter();

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createCharacter.mutateAsync({
        data: {
          name: form.name,
          nameMm: form.nameMm || undefined,
          fruit: form.fruit,
          costume: form.costume,
          personality: form.personality,
          promptDescription: form.promptDescription,
          referenceImageUrl: form.referenceImageUrl || undefined,
        },
      });
      queryClient.invalidateQueries({ queryKey: getListCharactersQueryKey() });
      setForm(emptyForm);
      setShowForm(false);
      toast({ title: "Character created / ဇာတ်ကောင် ဖန်တီးပြီး" });
    } catch {
      toast({ title: "Failed / မအောင်မြင်ပါ", variant: "destructive" });
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this character? / ဇာတ်ကောင် ဖျက်မလား?")) return;
    try {
      await deleteCharacter.mutateAsync({ id });
      queryClient.invalidateQueries({ queryKey: getListCharactersQueryKey() });
      toast({ title: "Deleted / ဖျက်ပြီး" });
    } catch {
      toast({ title: "Failed", variant: "destructive" });
    }
  };

  const handleAutoPrompt = () => {
    if (!form.fruit || !form.costume) return;
    const fruitItem = fruits?.items.find((f) => f.id === form.fruit);
    const costumeItem = costumes?.items.find((c) => c.id === form.costume);
    const desc = `3D chibi kawaii ${fruitItem?.promptText ?? form.fruit}, ${costumeItem?.promptText ?? form.costume}, with thanaka paste on cheeks, big sparkly eyes, chubby cute body, ultra detailed render`;
    setForm((f) => ({ ...f, promptDescription: desc }));
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-foreground">Characters</h2>
          <p className="text-muted-foreground text-sm font-myanmar">ဇာတ်ကောင် စာကြည့်တိုက်</p>
        </div>
        <button
          data-testid="button-add-character"
          onClick={() => setShowForm(!showForm)}
          className="bg-primary/20 hover:bg-primary/30 text-primary border border-primary/30 px-3 py-2 rounded-lg text-sm transition-all"
        >
          + Add / ထည့်
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="bg-card border border-border rounded-xl p-4 space-y-3">
          <h3 className="text-base font-semibold text-foreground">New Character / ဇာတ်ကောင်အသစ်</h3>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Name (English)</label>
              <input
                data-testid="input-character-name"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="Tamarind Baby"
                required
                className="w-full bg-background border border-border rounded-lg px-3 py-2 text-sm text-foreground"
              />
            </div>
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Name (Myanmar / မြန်မာ)</label>
              <input
                data-testid="input-character-name-mm"
                value={form.nameMm}
                onChange={(e) => setForm((f) => ({ ...f, nameMm: e.target.value }))}
                placeholder="မန်ကျည်းသားလေး"
                className="w-full bg-background border border-border rounded-lg px-3 py-2 text-sm text-foreground font-myanmar"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Fruit / သစ်သီး</label>
              <select
                data-testid="select-character-fruit"
                value={form.fruit}
                onChange={(e) => setForm((f) => ({ ...f, fruit: e.target.value }))}
                required
                className="w-full bg-background border border-border rounded-lg px-3 py-2 text-sm text-foreground"
              >
                <option value="">Select fruit...</option>
                {fruits?.items.map((f) => (
                  <option key={f.id} value={f.id}>{f.name} / {f.nameMm}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Costume / ဝတ်စုံ</label>
              <select
                data-testid="select-character-costume"
                value={form.costume}
                onChange={(e) => setForm((f) => ({ ...f, costume: e.target.value }))}
                required
                className="w-full bg-background border border-border rounded-lg px-3 py-2 text-sm text-foreground"
              >
                <option value="">Select costume...</option>
                {costumes?.items.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">Personality / ကိုယ်ရည်ကိုယ်သွေး</label>
            <input
              data-testid="input-character-personality"
              value={form.personality}
              onChange={(e) => setForm((f) => ({ ...f, personality: e.target.value }))}
              placeholder="Brave and adventurous..."
              required
              className="w-full bg-background border border-border rounded-lg px-3 py-2 text-sm text-foreground"
            />
          </div>
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs text-muted-foreground">Prompt Description</label>
              <button
                type="button"
                data-testid="button-auto-prompt"
                onClick={handleAutoPrompt}
                className="text-xs text-primary hover:underline"
              >
                Auto-generate
              </button>
            </div>
            <textarea
              data-testid="input-character-prompt"
              value={form.promptDescription}
              onChange={(e) => setForm((f) => ({ ...f, promptDescription: e.target.value }))}
              placeholder="3D chibi kawaii tamarind fruit baby character..."
              rows={3}
              required
              className="w-full bg-background border border-border rounded-lg px-3 py-2 text-sm text-foreground resize-none"
            />
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              data-testid="button-create-character"
              disabled={createCharacter.isPending}
              className="flex-1 bg-primary/20 hover:bg-primary/30 text-primary border border-primary/30 py-2 rounded-lg text-sm transition-all disabled:opacity-50"
            >
              {createCharacter.isPending ? "Creating..." : "Create / ဖန်တီး"}
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-4 bg-card hover:bg-muted/20 border border-border text-muted-foreground py-2 rounded-lg text-sm transition-all"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-32 bg-card border border-border rounded-xl animate-pulse" />
          ))}
        </div>
      ) : characters?.characters && characters.characters.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {characters.characters.map((char) => (
            <div
              key={char.id}
              data-testid={`card-character-${char.id}`}
              className="bg-card border border-border rounded-xl p-4 flex gap-3"
            >
              {char.referenceImageUrl ? (
                <img src={char.referenceImageUrl} alt={char.name} className="w-16 h-16 rounded-lg object-cover flex-shrink-0" />
              ) : (
                <div className="w-16 h-16 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center flex-shrink-0">
                  <span className="text-primary text-xl font-bold">{char.name[0]}</span>
                </div>
              )}
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-semibold text-foreground text-sm">{char.name}</h3>
                    {char.nameMm && <p className="text-xs text-muted-foreground font-myanmar">{char.nameMm}</p>}
                  </div>
                  <button
                    data-testid={`button-delete-character-${char.id}`}
                    onClick={() => handleDelete(char.id)}
                    className="text-xs text-destructive hover:underline flex-shrink-0"
                  >
                    Delete
                  </button>
                </div>
                <div className="flex gap-1 mt-1 flex-wrap">
                  <span className="text-[10px] bg-primary/10 text-primary border border-primary/20 px-1.5 py-0.5 rounded">{char.fruit}</span>
                  <span className="text-[10px] bg-muted/30 text-muted-foreground border border-border px-1.5 py-0.5 rounded">{char.costume}</span>
                </div>
                <p className="text-xs text-muted-foreground mt-1 line-clamp-1">{char.personality}</p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12 text-muted-foreground">
          <p className="text-sm">No characters yet / ဇာတ်ကောင်မရှိသေးပါ</p>
          <button
            data-testid="button-add-first-character"
            onClick={() => setShowForm(true)}
            className="mt-4 bg-primary/20 hover:bg-primary/30 text-primary border border-primary/30 px-4 py-2 rounded-lg text-sm transition-all"
          >
            Add First Character / ဇာတ်ကောင်ထည့်ပါ
          </button>
        </div>
      )}
    </div>
  );
}
