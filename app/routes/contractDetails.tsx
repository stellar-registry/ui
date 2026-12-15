import { useOutletContext } from "react-router"
import styles from "./contractDetails.module.css"
import { AccountField, DetailFields } from "~/components/detail-field"
import { UsageSection } from "~/components/usage-section"
import { type ContractOutletContext } from "~/lib/types"
import { useRootData } from "~/root"

export default function ContractDetails() {
	const { contract, fullName } = useOutletContext<ContractOutletContext>()
	const { stellarExpertUrl } = useRootData()

	return (
		<div className={styles.main}>
			{contract.deployer && (
				<DetailFields>
					<AccountField
						label="Deployer"
						address={contract.deployer}
						name={contract.deployer_name}
						href={`${stellarExpertUrl}/account/${contract.deployer}`}
					/>
				</DetailFields>
			)}
			<UsageSection
				pinnedOpen
				className={styles.usage}
				description="Cross-contract calls as easy as"
				items={buildContractUsageItems(fullName)}
				footer={
					<>
						<p style={{ marginBottom: "1em" }}>
							The macro downloads the Wasm associated with this Contract at
							build time, generates a type-safe Rust client for it, and
							instantiates it with this Contract's ID at the call point. Your
							editor's autocomplete should show all available methods as well as
							their argument and return types.
						</p>
						<p className="videoWrapper">
							<iframe
								src="https://www.youtube-nocookie.com/embed/xAlWmJOdMSQ?si=n2yYDkKbyqTAhiNP&start=86"
								title="Stellar Registry Full Walk-Through"
								allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
								referrerPolicy="strict-origin-when-cross-origin"
								allowFullScreen
							></iframe>
						</p>
					</>
				}
			/>
		</div>
	)
}

function buildContractUsageItems(contractName: string) {
	const varName = contractName.split("/").at(-1)?.replace("-", "_")
	const xcc = `let ${varName} = stellar_registry::import_contract!(env, "${contractName}");
${varName}.your_method(/* ... */);`
	return [
		{
			label: "In Your Method",
			lang: "rust",
			code: xcc,
		},
	]
}
