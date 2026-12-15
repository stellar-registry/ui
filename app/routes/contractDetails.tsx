import { useOutletContext } from "react-router"
import { AccountField, DetailFields } from "~/components/detail-field"
import { type ContractOutletContext } from "~/lib/types"
import { useRootData } from "~/root"

export default function ContractDetails() {
	const { contract } = useOutletContext<ContractOutletContext>()
	const { stellarExpertUrl } = useRootData()

	if (!contract.deployer) return <div />

	return (
		<DetailFields>
			<AccountField
				label="Deployer"
				address={contract.deployer}
				name={contract.deployer_name}
				href={`${stellarExpertUrl}/account/${contract.deployer}`}
			/>
		</DetailFields>
	)
}
