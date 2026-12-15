import { useOutletContext } from "react-router"
import { type Route } from "./+types/contractExplorer"
import { ContractExplorerSection } from "~/components/contract-explorer-section"
import { getNetwork } from "~/lib/network"
import {
	type ContractOutletContext,
	isContractOutletContext,
} from "~/lib/types"
import { useRootData } from "~/root"

export function meta({ matches }: Route.MetaArgs) {
	const parent = matches.find((m) => m?.id === "contract")
	const parentData = isContractOutletContext(parent?.loaderData)
		? parent.loaderData
		: undefined
	if (!parentData) return [{ title: "Explore Contract — Stellar Registry" }]
	return [{ title: `Explore ${parentData.fullName} — Stellar Registry` }]
}

export default function ContractExplorer() {
	const { contract, fullName } = useOutletContext<ContractOutletContext>()
	const { network } = useRootData()

	if (!contract.wasm_name) {
		return <p>This contract has no published Wasm to explore.</p>
	}

	return (
		<ContractExplorerSection
			contractId={contract.contract_id}
			contractName={fullName}
			network={getNetwork(network)}
		/>
	)
}
