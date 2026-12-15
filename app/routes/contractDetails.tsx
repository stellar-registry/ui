import { useOutletContext } from "react-router"
import {
	AccountField,
	DetailField,
	DetailFields,
} from "~/components/detail-field"
import { type ContractOutletContext } from "~/lib/types"
import { prefixName } from "~/lib/util"
import { useRootData } from "~/root"

export default function ContractDetails() {
	const { contract } = useOutletContext<ContractOutletContext>()
	const { stellarExpertUrl } = useRootData()

	const hasWasm = !!contract.wasm_name
	const fullWasmName = hasWasm
		? prefixName(contract.wasm_name!, contract.wasm_channel)
		: ""

	return (
		<DetailFields>
			<DetailField
				label="Contract ID"
				href={`${stellarExpertUrl}/contract/${contract.contract_id}`}
				external
			>
				{contract.contract_id}
			</DetailField>

			{contract.deployer && (
				<AccountField
					label="Deployer"
					address={contract.deployer}
					name={contract.deployer_name}
					href={`${stellarExpertUrl}/account/${contract.deployer}`}
				/>
			)}

			{hasWasm && (
				<DetailField
					label="Wasm"
					href={`/wasms/${fullWasmName}/v/${contract.wasm_version}`}
				>
					{`${fullWasmName}@v${contract.wasm_version}`}
				</DetailField>
			)}

			<DetailField label="Deployed">
				{new Date(contract.created_at).toLocaleString()}
			</DetailField>

			<DetailField label="Ledger">
				{contract.ledger_sequence.toLocaleString()}
			</DetailField>

			<DetailField
				label="Transaction"
				href={`${stellarExpertUrl}/tx/${contract.transaction_hash}`}
				external
			>
				{contract.transaction_hash}
			</DetailField>
		</DetailFields>
	)
}
