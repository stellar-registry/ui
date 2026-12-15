import { useEffect, useState } from "react"

import { CodeBlock } from "./code-block"
import styles from "./usage-section.module.css"

interface UsageSectionProps {
	items: {
		label?: string
		code: string
		lang?: string
		description?: React.ReactNode
	}[]
	description?: string
	footer?: React.ReactNode
	/** Always expanded, with no toggle; ignores the stored preference. */
	pinnedOpen?: boolean
	className?: string
}

const STORAGE_KEY = "registry-usage-expanded"
const docsHref = "https://stellarscaffold.org/docs/registry"

export function UsageSection({
	items,
	description,
	footer,
	pinnedOpen = false,
	className,
}: UsageSectionProps) {
	const [expanded, setExpanded] = useState(true)

	useEffect(() => {
		const stored = localStorage.getItem(STORAGE_KEY)
		if (!pinnedOpen && stored !== null) setExpanded(stored === "true")
	}, [pinnedOpen])

	function toggle() {
		const next = !expanded
		setExpanded(next)
		localStorage.setItem(STORAGE_KEY, String(next))
	}

	return (
		<section className={`${styles.section} ${className ?? ""}`.trim()}>
			<div className={styles.header}>
				<h2 className={styles.heading}>Use in your contract</h2>
				{!pinnedOpen && (
					<button
						className={styles.toggle}
						onClick={toggle}
						aria-expanded={expanded}
					>
						{expanded ? "Hide" : "Show"}
					</button>
				)}
			</div>
			{expanded && (
				<div className={styles.body}>
					{description && <p className={styles.description}>{description}</p>}
					{items.map(({ label, lang, code, description = null }, i) => (
						<div key={i} className={styles.item}>
							{label && <p className={styles.itemLabel}>{label}</p>}
							<CodeBlock lang={lang}>{code}</CodeBlock>
							{description}
						</div>
					))}
					{footer && <div className={styles.footer}>{footer}</div>}
					<p className={styles.footer}>
						<a
							href={docsHref}
							target="_blank"
							rel="noopener noreferrer"
							className={styles.descriptionLink}
						>
							Read the docs →
						</a>
					</p>
				</div>
			)}
		</section>
	)
}
