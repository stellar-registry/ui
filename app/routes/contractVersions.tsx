import { Link, useOutletContext } from "react-router"
import { type Route } from "./+types/contractVersions"
import styles from "./contractVersions.module.css"
import {
	type ContractOutletContext,
	type ContractVersion,
	isContractOutletContext,
} from "~/lib/types"
import { prefixName } from "~/lib/util"
import { useRootData } from "~/root"

export function meta({ matches }: Route.MetaArgs) {
	const parent = matches.find((m) => m?.id === "contract")
	const parentData = isContractOutletContext(parent?.loaderData)
		? parent.loaderData
		: undefined
	if (!parentData) return [{ title: "Contract Versions — Stellar Registry" }]
	return [{ title: `${parentData.fullName} versions — Stellar Registry` }]
}

export default function ContractVersions() {
	const { contract } = useOutletContext<ContractOutletContext>()
	const versions = contract.versions.slice().reverse()

	return (
		<div className={styles.list}>
			{versions.map((version, i) => (
				<VersionRow
					key={version.version_index}
					version={version}
					isLatest={i === 0}
				/>
			))}
		</div>
	)
}

function VersionRow({
	version,
	isLatest,
}: {
	version: ContractVersion
	isLatest: boolean
}) {
	const { stellarExpertUrl } = useRootData()
	const wasmName = version.wasm_name
		? prefixName(version.wasm_name, version.wasm_channel ?? undefined)
		: undefined

	return (
		<div className={styles.row}>
			<div className={styles.rowMain}>
				<span className={styles.rowIndex}>{version.version_index}</span>
				{wasmName ? (
					<Link
						to={`/wasms/${wasmName}/v/${version.wasm_version}`}
						className={styles.rowWasm}
					>
						{wasmName}@v{version.wasm_version}
					</Link>
				) : (
					<span className={styles.rowUnpublished}>unpublished Wasm</span>
				)}
				<span className={styles.rowKind}>{version.kind}</span>
				{isLatest && <span className={styles.rowLatest}>latest</span>}
			</div>
			{version.wasm_hash && (
				<p className={styles.rowHash}>{version.wasm_hash}</p>
			)}
			<p className={styles.rowEvent}>
				{new Date(version.created_at).toLocaleString()} · ledger{" "}
				{version.ledger_sequence.toLocaleString()} ·{" "}
				<a
					href={`${stellarExpertUrl}/tx/${version.transaction_hash}`}
					target="_blank"
					rel="noreferrer"
				>
					transaction
				</a>
			</p>
		</div>
	)
}
