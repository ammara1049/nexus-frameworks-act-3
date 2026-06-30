"use client";

import { useMemo, useState } from "react";
import LibroCard from "../../components/LibroCard";

export default function CatalogClient({ publications = [] }) {
	const [category, setCategory] = useState("all");
	const [search, setSearch] = useState("");
	const [sort, setSort] = useState("default");

	const categories = useMemo(() => {
		const map = new Map();
		publications.forEach((p) => {
			(p.categories || []).forEach((c) => {
				if (!map.has(c.slug)) map.set(c.slug, c.name || c.slug);
			});
		});
		return [{ slug: "all", name: "Todas" }, ...[...map.entries()].map(([slug, name]) => ({ slug, name }))];
	}, [publications]);

	const filtered = useMemo(() => {
		let list = publications.slice();
		if (category !== "all") {
			list = list.filter((p) => (p.categories || []).some((c) => c.slug === category));
		}
		if (search.trim()) {
			const q = search.toLowerCase();
			list = list.filter((p) => (p.title || "").toLowerCase().includes(q) || (p.author || "").toLowerCase().includes(q));
		}
		if (sort === "title") list.sort((a, b) => (a.title || "").localeCompare(b.title || ""));
		if (sort === "price_asc") list.sort((a, b) => (a.price || 0) - (b.price || 0));
		if (sort === "price_desc") list.sort((a, b) => (b.price || 0) - (a.price || 0));
		return list;
	}, [publications, category, search, sort]);

	return (
		<div>
			<div style={{ display: "flex", gap: 8, alignItems: "center" }}>
				<input
					aria-label="Buscar publicaciones"
					placeholder="Buscar por título o autor"
					value={search}
					onChange={(e) => setSearch(e.target.value)}
					style={{ padding: "8px 10px", borderRadius: 8, border: "1px solid #ccc" }}
				/>

				<select value={sort} onChange={(e) => setSort(e.target.value)} style={{ padding: "8px 10px", borderRadius: 8, border: "1px solid #ccc" }}>
					<option value="default">Orden: por defecto</option>
					<option value="title">Ordenar por título (A-Z)</option>
					<option value="price_asc">Precio ascendente</option>
					<option value="price_desc">Precio descendente</option>
				</select>
			</div>
			<div className="catalog-controls" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, marginTop: 12 }}>
				<div className="category-pills" style={{ display: "flex", gap: 8, overflowX: "auto", padding: "6px 0" }}>
					{categories.map((c) => (
						<button key={c.slug} onClick={() => setCategory(c.slug)} className={c.slug === category ? "pill pill--active" : "pill"} aria-pressed={category === c.slug}>
							{c.name}
						</button>
					))}
				</div>
			</div>

			<div className="catalog__books">
				{filtered.map((book) => (
					<LibroCard key={book.id} book={book} />
				))}
			</div>
		</div>
	);
}
