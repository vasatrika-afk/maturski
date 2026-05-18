import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Toaster } from "@/components/ui/sonner";

export const Route = createFileRoute("/")({ component: Index });

type Review = { id: string; name: string; rating: number; comment: string; created_at: string };
type CafeTable = { id: string; label: string; seats: number; grid_x: number; grid_y: number };
type Reservation = { id: string; table_id: string; reservation_date: string; reservation_time: string; name: string; guests: number };

const navItems = [
  { label: "Početna", href: "#home" },
  { label: "O nama", href: "#o-nama" },
  { label: "Meni", href: "#meni" },
  { label: "Ocene", href: "#ocene" },
  { label: "Galerija", href: "#galerija" },
  { label: "Lokacija", href: "#lokacija" },
  { label: "Rezervacija", href: "#rezervacija" },
];

const menuItems = [
  { name: "Espresso", desc: "Jak, intenzivan i aromatičan - osnova svake dobre kafe.", price: "280 RSD", img: "https://images.unsplash.com/photo-1511920170033-f8396924c348?w=600" },
  { name: "Cappuccino", desc: "Savršen balans espressa, vrućeg mleka i pene.", price: "320 RSD", img: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=600" },
  { name: "Latte", desc: "Kremasta i blaga kafa sa većom količinom mleka.", price: "330 RSD", img: "https://images.unsplash.com/photo-1561882468-9110e03e0f78?w=600" },
  { name: "Mocha", desc: "Spoj kafe i čokolade — bogat i kremast.", price: "350 RSD", img: "https://images.unsplash.com/photo-1578314675249-a6910f80cc4e?w=600" },
  { name: "Americano", desc: "Espresso sa toplom vodom, blagog i uravnoteženog ukusa.", price: "370 RSD", img: "https://images.unsplash.com/photo-1551030173-122aabc4489c?w=600" },
  { name: "Iced Coffee", desc: "Osvežavajuća ledena kafa za tople dane.", price: "400 RSD", img: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=600" },
];

const gallery = [
  { src: "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=600", alt: "Kafić enterijer" },
  { src: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=600", alt: "Espresso shot" },
  { src: "https://images.unsplash.com/photo-1470337458703-46ad1756a187?w=600", alt: "Kafa i desert" },
  { src: "https://images.unsplash.com/photo-1442512595331-e89e73853f31?w=600", alt: "Radna atmosfera" },
  { src: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=600", alt: "Cappuccino" },
  { src: "https://images.unsplash.com/photo-1498804103079-a6351b050096?w=600", alt: "Latte art" },
  { src: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=600", alt: "Cold coffee" },
  { src: "https://images.unsplash.com/photo-1559496417-e7f25cb247f3?w=600", alt: "Barista" },
];

const workingHours = [
  { day: "Ponedeljak - Petak", hours: "08:00 - 24:00" },
  { day: "Subota", hours: "08:00 - 24:00" },
  { day: "Nedelja", hours: "09:00 - 22:00" },
];

function Stars({ value, onChange }: { value: number; onChange?: (n: number) => void }) {
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          onClick={() => onChange?.(n)}
          className={`text-2xl leading-none ${n <= value ? "text-secondary" : "text-muted-foreground/40"} ${onChange ? "cursor-pointer hover:scale-110 transition" : "cursor-default"}`}
          aria-label={`${n} zvezdica`}
        >
          ★
        </button>
      ))}
    </div>
  );
}

function ReviewForm({ onDone }: { onDone: () => void }) {
  const [name, setName] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const qc = useQueryClient();
  const m = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("reviews").insert({ name: name.trim(), rating, comment: comment.trim() });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Hvala na oceni!");
      setName(""); setComment(""); setRating(5);
      qc.invalidateQueries({ queryKey: ["reviews"] });
      onDone();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!name.trim() || !comment.trim()) return toast.error("Popunite ime i komentar");
        m.mutate();
      }}
      className="bg-card p-6 rounded-2xl shadow-md space-y-4 border border-border"
    >
      <h3 className="text-xl font-serif font-bold text-accent">Ostavite svoju ocenu</h3>
      <input
        value={name} onChange={(e) => setName(e.target.value)} maxLength={80} required
        placeholder="Vaše ime"
        className="w-full px-4 py-3 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-background"
      />
      <div className="flex items-center gap-3">
        <span className="text-sm text-muted-foreground">Ocena:</span>
        <Stars value={rating} onChange={setRating} />
      </div>
      <textarea
        value={comment} onChange={(e) => setComment(e.target.value)} maxLength={1000} required rows={3}
        placeholder="Podelite vaše iskustvo..."
        className="w-full px-4 py-3 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-background"
      />
      <button
        type="submit" disabled={m.isPending}
        className="w-full bg-primary text-primary-foreground py-3 rounded-lg hover:opacity-90 transition font-medium disabled:opacity-50"
      >
        {m.isPending ? "Šaljem..." : "Pošalji ocenu"}
      </button>
    </form>
  );
}

function ReservationModal({
  table, onClose, existing,
}: { table: CafeTable; onClose: () => void; existing: Reservation[] }) {
  const today = new Date().toISOString().split("T")[0];
  const [date, setDate] = useState(today);
  const [time, setTime] = useState("19:00");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [guests, setGuests] = useState(2);
  const [notes, setNotes] = useState("");
  const qc = useQueryClient();

  const takenSlots = existing
    .filter((r) => r.table_id === table.id && r.reservation_date === date)
    .map((r) => r.reservation_time.slice(0, 5));

  const m = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("reservations").insert({
        table_id: table.id,
        name: name.trim(),
        phone: phone.trim(),
        guests,
        reservation_date: date,
        reservation_time: time,
        notes: notes.trim() || null,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success(`Rezervisali ste sto ${table.label}!`);
      qc.invalidateQueries({ queryKey: ["reservations"] });
      onClose();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4" onClick={onClose}>
      <div className="bg-card rounded-2xl shadow-2xl max-w-md w-full p-6 max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="flex justify-between items-start mb-4">
          <div>
            <h3 className="text-2xl font-serif font-bold text-accent">Sto {table.label}</h3>
            <p className="text-sm text-muted-foreground">Kapacitet: {table.seats} osoba</p>
          </div>
          <button onClick={onClose} className="text-2xl text-muted-foreground hover:text-foreground leading-none">×</button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (guests > table.seats) return toast.error(`Sto ima samo ${table.seats} mesta`);
            if (takenSlots.includes(time)) return toast.error("Ovaj termin je već zauzet");
            m.mutate();
          }}
          className="space-y-4"
        >
          <input required maxLength={80} value={name} onChange={(e) => setName(e.target.value)} placeholder="Ime i prezime" className="w-full px-4 py-3 border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary" />
          <input required maxLength={30} value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Telefon" type="tel" className="w-full px-4 py-3 border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary" />
          <div className="grid grid-cols-2 gap-3">
            <input required type="date" min={today} value={date} onChange={(e) => setDate(e.target.value)} className="w-full px-4 py-3 border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary" />
            <input required type="time" value={time} onChange={(e) => setTime(e.target.value)} className="w-full px-4 py-3 border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary" />
          </div>
          {takenSlots.length > 0 && (
            <p className="text-xs text-destructive">Zauzeto na {date}: {takenSlots.join(", ")}</p>
          )}
          <div>
            <label className="block text-sm text-muted-foreground mb-1">Broj osoba</label>
            <select value={guests} onChange={(e) => setGuests(Number(e.target.value))} className="w-full px-4 py-3 border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary">
              {Array.from({ length: table.seats }, (_, i) => i + 1).map((n) => (
                <option key={n} value={n}>{n} {n === 1 ? "osoba" : "osoba/e"}</option>
              ))}
            </select>
          </div>
          <textarea maxLength={500} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Napomena (opciono)" rows={2} className="w-full px-4 py-3 border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary" />
          <button type="submit" disabled={m.isPending} className="w-full bg-primary text-primary-foreground py-3 rounded-lg hover:opacity-90 transition font-medium disabled:opacity-50">
            {m.isPending ? "Rezervišem..." : "Potvrdi rezervaciju"}
          </button>
        </form>
      </div>
    </div>
  );
}

function Chair({ pos }: { pos: "top" | "bottom" | "left" | "right" }) {
  const cls: Record<string, string> = {
    top: "left-1/2 -translate-x-1/2 -top-2",
    bottom: "left-1/2 -translate-x-1/2 -bottom-2",
    left: "top-1/2 -translate-y-1/2 -left-2",
    right: "top-1/2 -translate-y-1/2 -right-2",
  };
  return <div className={`absolute w-4 h-4 rounded-sm bg-secondary border border-primary/40 ${cls[pos]}`} />;
}

function TableCard({ table, reserved, onClick }: { table: CafeTable; reserved: boolean; onClick: () => void }) {
  // Show chairs based on seat count
  const chairs: ("top" | "bottom" | "left" | "right")[] = [];
  const count = Math.min(table.seats, 4);
  const order: ("top" | "bottom" | "left" | "right")[] = ["top", "bottom", "left", "right"];
  for (let i = 0; i < count; i++) chairs.push(order[i]);

  return (
    <button
      onClick={onClick}
      className={`relative aspect-square rounded-xl border-2 flex flex-col items-center justify-center transition-all hover:scale-105 ${
        reserved
          ? "bg-destructive/10 border-destructive/40 hover:border-destructive"
          : "bg-card border-border hover:border-primary hover:shadow-lg"
      }`}
    >
      {chairs.map((p) => <Chair key={p} pos={p} />)}
      <div className="font-serif font-bold text-lg text-accent">{table.label}</div>
      <div className="text-xs text-muted-foreground">{table.seats} mesta</div>
      {reserved && <div className="text-[10px] text-destructive mt-1 font-semibold">REZERVISANO DANAS</div>}
    </button>
  );
}

function Index() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewLimit, setReviewLimit] = useState(3);
  const [selectedTable, setSelectedTable] = useState<CafeTable | null>(null);
  const today = new Date().toISOString().split("T")[0];

  const reviewsQ = useQuery({
    queryKey: ["reviews"],
    queryFn: async (): Promise<Review[]> => {
      const { data, error } = await supabase.from("reviews").select("*").order("created_at", { ascending: false }).limit(50);
      if (error) throw error;
      return data ?? [];
    },
  });

  const tablesQ = useQuery({
    queryKey: ["tables"],
    queryFn: async (): Promise<CafeTable[]> => {
      const { data, error } = await supabase.from("cafe_tables").select("*").order("grid_y").order("grid_x");
      if (error) throw error;
      return data ?? [];
    },
  });

  const reservationsQ = useQuery({
    queryKey: ["reservations"],
    queryFn: async (): Promise<Reservation[]> => {
      const { data, error } = await supabase
        .from("reservations")
        .select("id,table_id,reservation_date,reservation_time,name,guests")
        .gte("reservation_date", today);
      if (error) throw error;
      return data ?? [];
    },
  });

  const reservedToday = useMemo(() => {
    const set = new Set<string>();
    (reservationsQ.data ?? []).forEach((r) => { if (r.reservation_date === today) set.add(r.table_id); });
    return set;
  }, [reservationsQ.data, today]);

  // Realtime: subscribe to reservations & reviews
  const qc = useQueryClient();
  useEffect(() => {
    const ch = supabase
      .channel("public-changes")
      .on("postgres_changes", { event: "*", schema: "public", table: "reservations" }, () => qc.invalidateQueries({ queryKey: ["reservations"] }))
      .on("postgres_changes", { event: "*", schema: "public", table: "reviews" }, () => qc.invalidateQueries({ queryKey: ["reviews"] }))
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [qc]);

  const smoothScroll = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const href = e.currentTarget.getAttribute("href");
    if (!href?.startsWith("#")) return;
    const el = document.querySelector(href);
    if (el) {
      e.preventDefault();
      window.scrollTo({ top: (el as HTMLElement).offsetTop - 80, behavior: "smooth" });
      setMobileOpen(false);
    }
  };

  const reviews = reviewsQ.data ?? [];

  return (
    <div className="min-h-screen bg-background text-foreground font-sans">
      <Toaster richColors position="top-right" />

      {/* Header */}
      <header className="sticky top-0 z-50 bg-card/95 backdrop-blur shadow-sm">
        <nav className="container mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-2">
              <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center text-primary-foreground text-xl">☕</div>
              <h1 className="text-2xl font-serif font-bold text-accent">LAB <span className="text-primary">Caffe</span></h1>
            </div>
            <ul className="hidden md:flex space-x-6">
              {navItems.map((n) => (
                <li key={n.href}><a href={n.href} onClick={smoothScroll} className="text-accent hover:text-primary transition font-medium">{n.label}</a></li>
              ))}
            </ul>
            <div className="flex items-center gap-3">
              <a href="#rezervacija" onClick={smoothScroll} className="hidden sm:inline-block bg-primary text-primary-foreground px-5 py-2 rounded-full hover:opacity-90 transition font-medium">Rezervacija</a>
              <button onClick={() => setMobileOpen((v) => !v)} className="md:hidden text-accent text-2xl" aria-label="Meni">☰</button>
            </div>
          </div>
          {mobileOpen && (
            <ul className="md:hidden mt-4 space-y-3">
              {navItems.map((n) => (
                <li key={n.href}><a href={n.href} onClick={smoothScroll} className="block py-1 text-accent hover:text-primary">{n.label}</a></li>
              ))}
            </ul>
          )}
        </nav>
      </header>

      {/* Hero */}
      <section id="home" className="relative overflow-hidden bg-cover bg-center" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=1600')" }}>
        <div className="absolute inset-0 bg-black/55 z-0" />
        <div className="container mx-auto px-4 py-24 md:py-32 relative z-10">
          <div className="max-w-3xl">
            <h2 className="text-4xl md:text-6xl font-serif font-bold text-white mb-6">
              Dobrodošli u <span className="text-secondary">LAB Caffe</span>
            </h2>
            <p className="text-xl text-white/90 mb-8">
              Mesto gde se susreću ljubitelji kvalitetne kafe, prijatna atmosfera i vrhunska usluga. Svaka šoljica je mala umetnost.
            </p>
            <div className="flex flex-wrap gap-4">
              <a href="#meni" onClick={smoothScroll} className="bg-primary text-primary-foreground px-8 py-3 rounded-full hover:opacity-90 transition font-medium">Pogledajte meni</a>
              <a href="#rezervacija" onClick={smoothScroll} className="bg-white/10 backdrop-blur text-white border border-white/40 px-8 py-3 rounded-full hover:bg-white hover:text-accent transition font-medium">Rezervišite sto</a>
            </div>
          </div>
        </div>
      </section>

      {/* O nama */}
      <section id="o-nama" className="py-20 bg-card">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-accent mb-3">O nama</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">LAB Caffe je više od običnog kafića — to je laboratorija za kafu gde svaki detalj ima značaj.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { icon: "🌱", title: "Premium zrna", desc: "Koristimo najkvalitetnija zrna iz specijalizovanih plantaža širom sveta." },
              { icon: "🎓", title: "Stručni baristi", desc: "Sertifikovani profesionalci sa godinama iskustva u pripremi specijalitet kafe." },
              { icon: "❤️", title: "Atmosfera", desc: "Dizajniran prostor za druženje i opuštanje uz prijatnu muziku." },
            ].map((c) => (
              <div key={c.title} className="bg-background p-8 rounded-2xl text-center border border-border">
                <div className="w-16 h-16 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-2xl mx-auto mb-5">{c.icon}</div>
                <h3 className="text-xl font-bold text-accent mb-3">{c.title}</h3>
                <p className="text-muted-foreground">{c.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Meni */}
      <section id="meni" className="py-20 bg-gradient-to-b from-card to-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-accent mb-3">Naš meni</h2>
            <p className="text-muted-foreground">Istražite našu ponudu kafe i napitaka</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {menuItems.map((m) => (
              <div key={m.name} className="bg-card rounded-2xl shadow-md overflow-hidden border border-border hover:shadow-xl transition">
                <img src={m.img} alt={m.name} className="w-full h-48 object-cover" loading="lazy" />
                <div className="p-6">
                  <h3 className="text-xl font-bold text-accent mb-2">{m.name}</h3>
                  <p className="text-muted-foreground mb-4 text-sm">{m.desc}</p>
                  <span className="text-primary font-bold text-lg">{m.price}</span>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-16 text-center">
            <h3 className="text-2xl font-serif font-bold text-accent mb-6">Pun meni</h3>
            <img src="/images/meni.png" alt="Pun meni LAB Caffe" className="mx-auto rounded-2xl shadow-lg w-full max-w-3xl" />
          </div>
        </div>
      </section>

      {/* Ocene */}
      <section id="ocene" className="py-20 bg-card">
        <div className="container mx-auto px-4">
          <div className="text-center mb-10">
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-accent mb-3">Šta kažu naši gosti</h2>
            <p className="text-muted-foreground">Pravi komentari pravih posetilaca</p>
          </div>

          <div className="max-w-2xl mx-auto mb-10">
            {showReviewForm ? (
              <ReviewForm onDone={() => setShowReviewForm(false)} />
            ) : (
              <div className="text-center">
                <button onClick={() => setShowReviewForm(true)} className="bg-primary text-primary-foreground px-8 py-3 rounded-full hover:opacity-90 transition font-medium">
                  ✍️ Ostavite svoju ocenu
                </button>
              </div>
            )}
          </div>

          {reviewsQ.isLoading && <p className="text-center text-muted-foreground">Učitavam ocene...</p>}
          {!reviewsQ.isLoading && reviews.length === 0 && (
            <p className="text-center text-muted-foreground">Još uvek nema ocena. Budite prvi!</p>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {reviews.slice(0, reviewLimit).map((r) => (
              <div key={r.id} className="bg-background p-6 rounded-2xl border border-border">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-bold text-accent">{r.name}</h4>
                  <span className="text-xs text-muted-foreground">{new Date(r.created_at).toLocaleDateString("sr-RS")}</span>
                </div>
                <Stars value={r.rating} />
                <p className="text-muted-foreground mt-3 italic">"{r.comment}"</p>
              </div>
            ))}
          </div>

          {reviews.length > reviewLimit && (
            <div className="text-center mt-10">
              <button onClick={() => setReviewLimit((n) => n + 6)} className="bg-accent text-accent-foreground px-8 py-3 rounded-full hover:opacity-90 transition font-medium">
                Učitaj još ocena
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Galerija */}
      <section id="galerija" className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-10">
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-accent mb-3">Galerija</h2>
            <p className="text-muted-foreground">Atmosfera LAB Caffe-a</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {gallery.map((g, i) => (
              <div key={i} className="relative overflow-hidden rounded-xl group">
                <img src={g.src} alt={g.alt} className="w-full h-48 object-cover group-hover:scale-110 transition duration-500" loading="lazy" />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center">
                  <span className="text-white font-medium">{g.alt}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Lokacija */}
      <section id="lokacija" className="py-20 bg-card">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
            <div>
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-accent mb-6">Lokacija i radno vreme</h2>
              <div className="space-y-5">
                <div>
                  <h3 className="text-lg font-bold text-accent mb-1">Adresa</h3>
                  <p className="text-muted-foreground">Kumodraška 172, Beograd</p>
                </div>
                <div>
                  <h3 className="text-lg font-bold text-accent mb-1">Kontakt</h3>
                  <p className="text-muted-foreground">+381 67 733 2525</p>
                  <p className="text-muted-foreground">info@labkafe.rs</p>
                </div>
                <div>
                  <h3 className="text-lg font-bold text-accent mb-2">Radno vreme</h3>
                  {workingHours.map((w) => (
                    <div key={w.day} className="flex justify-between py-2 border-b border-border last:border-0">
                      <span className="font-medium">{w.day}</span>
                      <span className="text-primary font-semibold">{w.hours}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="rounded-2xl overflow-hidden shadow-lg h-96 border border-border">
              <iframe title="Mapa" src="https://www.google.com/maps?q=Kumodraska+172+Beograd&output=embed" width="100%" height="100%" style={{ border: 0 }} loading="lazy" />
            </div>
          </div>
        </div>
      </section>

      {/* Rezervacija */}
      <section id="rezervacija" className="py-20 bg-gradient-to-br from-secondary/20 via-background to-primary/10">
        <div className="container mx-auto px-4">
          <div className="text-center mb-10">
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-accent mb-3">Rezervišite sto</h2>
            <p className="text-muted-foreground">Kliknite na bilo koji sto da rezervišete</p>
          </div>

          <div className="max-w-4xl mx-auto bg-card rounded-3xl shadow-xl p-6 md:p-10 border border-border">
            <div className="mb-6 flex flex-wrap gap-4 justify-center text-sm">
              <span className="flex items-center gap-2"><span className="w-4 h-4 rounded bg-card border-2 border-border" /> Slobodan</span>
              <span className="flex items-center gap-2"><span className="w-4 h-4 rounded bg-destructive/10 border-2 border-destructive/40" /> Rezervisan danas</span>
              <span className="flex items-center gap-2"><span className="w-3 h-3 rounded-sm bg-secondary border border-primary/40" /> Stolica</span>
            </div>

            {/* Cafe floorplan label */}
            <div className="bg-muted/40 rounded-2xl p-6 md:p-10 border-2 border-dashed border-border">
              <p className="text-center text-xs uppercase tracking-widest text-muted-foreground mb-6">Plan kafića</p>
              {tablesQ.isLoading ? (
                <p className="text-center text-muted-foreground py-10">Učitavam stolove...</p>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-10 max-w-3xl mx-auto">
                  {(tablesQ.data ?? []).map((t) => (
                    <TableCard
                      key={t.id}
                      table={t}
                      reserved={reservedToday.has(t.id)}
                      onClick={() => setSelectedTable(t)}
                    />
                  ))}
                </div>
              )}
            </div>

            <p className="text-center text-xs text-muted-foreground mt-6">
              Status "rezervisano danas" je informativan — možete rezervisati sto za drugi datum/vreme.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-accent text-accent-foreground py-12">
        <div className="container mx-auto px-4 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <h3 className="text-2xl font-serif font-bold mb-3">LAB <span className="text-secondary">Caffe</span></h3>
            <p className="text-accent-foreground/70">Mesto gde se susreću ljubitelji kvalitetne kafe.</p>
          </div>
          <div>
            <h4 className="font-bold mb-3">Brzi linkovi</h4>
            <ul className="space-y-2">
              {navItems.map((n) => (
                <li key={n.href}><a href={n.href} onClick={smoothScroll} className="text-accent-foreground/70 hover:text-secondary transition">{n.label}</a></li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="font-bold mb-3">Radno vreme</h4>
            {workingHours.map((w) => (
              <div key={w.day} className="flex justify-between text-sm text-accent-foreground/70 py-1">
                <span>{w.day}</span><span>{w.hours}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="border-t border-white/10 mt-10 pt-6 text-center text-accent-foreground/60 text-sm">
          © 2024 LAB Caffe. Sva prava zadržana.
        </div>
      </footer>

      {selectedTable && (
        <ReservationModal
          table={selectedTable}
          onClose={() => setSelectedTable(null)}
          existing={reservationsQ.data ?? []}
        />
      )}
    </div>
  );
}
