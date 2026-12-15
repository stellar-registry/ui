import {
	data,
	isRouteErrorResponse,
	Link,
	Outlet,
	useMatches,
} from "react-router"
import { type Route } from "./+types/contractOverview"
import styles from "./contractOverview.module.css"
import { Badge } from "~/components/badge"
import {
	SidebarAlert,
	SidebarLink,
	SidebarPanel,
} from "~/components/detail-sidebar"
import { IconContract } from "~/components/icon-contract"
import { SourceVerification } from "~/components/source-verification"
import { UsageSection } from "~/components/usage-section"
import { getContract } from "~/lib/api"
import { type ContractOutletContext } from "~/lib/types"
import { getFullName, prefixName } from "~/lib/util"
import { verifiedSourceUrl as getVerifiedSourceUrl } from "~/lib/verification"
import { useRootData } from "~/root"

export async function loader({ params, context }: Route.LoaderArgs) {
	const { name, channel } = params
	try {
		const contract = await getContract(
			name,
			channel,
			context.cloudflare.env.REGISTRY_API_URL,
		)
		return {
			contract,
			name,
			channel,
			fullName: getFullName(contract),
		} satisfies ContractOutletContext
	} catch (e) {
		console.error(e)
		if (isRouteErrorResponse(e) && e.status === 500) {
			throw e
		}
		throw data("Contract not found", { status: 404 })
	}
}

export function meta({ loaderData }: Route.MetaArgs) {
	if (!loaderData) return [{ title: "Contract Not Found" }]
	return [{ title: `${loaderData.fullName} — Stellar Registry` }]
}

export default function ContractOverview({ loaderData }: Route.ComponentProps) {
	const { contract, fullName } = loaderData
	const { network, stellarExpertUrl } = useRootData()
	const subPage = useMatches().find(
		(m) => m.id === "contractVersions" || m.id === "contractExplorer",
	)?.id
	const validation = contract.verified

	const hasWasm = !!contract.wasm_name
	const fullWasmName = hasWasm
		? prefixName(contract.wasm_name!, contract.wasm_channel)
		: ""
	const wasmAndVersion = hasWasm
		? `${fullWasmName}@v${contract.wasm_version}`
		: ""
	const verifiedSourceUrl = validation
		? getVerifiedSourceUrl(validation)
		: undefined

	return (
		<main className={styles.main}>
			<header className={styles.header}>
				<div className={styles.titleRow}>
					<h1 className={styles.title}>
						<IconContract />
						{fullName}
					</h1>

					{hasWasm && (
						<Badge variant="secondary" asChild>
							<Link
								to={`/wasms/${fullWasmName}/v/${contract.wasm_version}`}
								className={styles.badgeLink}
							>
								{wasmAndVersion}
							</Link>
						</Badge>
					)}
					{validation && <Badge variant="secondary">Verified Build</Badge>}
				</div>
				<a
					href={`${stellarExpertUrl}/contract/${contract.contract_id}`}
					target="_blank"
					rel="noopener noreferrer"
					className={styles.contractId}
				>
					{contract.contract_id}
				</a>
			</header>

			{subPage === "contractExplorer" ? (
				<>
					<Link to={`/contracts/${fullName}`} className={styles.backLink}>
						← Contract overview
					</Link>
					<Outlet context={loaderData} />
				</>
			) : (
				<div className={styles.layout}>
					<Outlet context={loaderData} />

					<aside className={styles.sidebar}>
						{network === "testnet" && (
							<SidebarAlert
								href="https://stellar.rgstry.xyz"
								linkText="Switch to Mainnet →"
							>
								Testnet data — this contract may not exist on mainnet.
							</SidebarAlert>
						)}
						<SidebarPanel>
							{subPage && (
								<SidebarLink href={`/contracts/${fullName}`}>
									Contract Overview
								</SidebarLink>
							)}
							{subPage !== "contractVersions" &&
								contract.versions.length > 0 && (
									<SidebarLink href={`/contracts/${fullName}/versions`}>
										All Versions
									</SidebarLink>
								)}
							{subPage !== "contractExplorer" && hasWasm && (
								<SidebarLink href={`/contracts/${fullName}/explorer`}>
									Explore Contract
								</SidebarLink>
							)}
							<SidebarLink
								href={`${stellarExpertUrl}/contract/${contract.contract_id}`}
								external
							>
								View on Stellar Expert
							</SidebarLink>
							{verifiedSourceUrl && (
								<SidebarLink href={verifiedSourceUrl} external>
									View Verified Source
								</SidebarLink>
							)}
							{hasWasm && (
								<SidebarLink href={`/wasms/${fullWasmName}`}>
									View Wasm
								</SidebarLink>
							)}
							{contract.deployer && (
								<SidebarLink
									href={`${stellarExpertUrl}/account/${contract.deployer}`}
									external
								>
									View Deployer
								</SidebarLink>
							)}
						</SidebarPanel>
					</aside>
				</div>
			)}

			{subPage !== "contractExplorer" && (
				<>
					<UsageSection
						description="Cross-contract calls as easy as"
						items={buildContractUsageItems(fullName)}
						footer={
							<>
								<p style={{ marginBottom: "1em" }}>
									The macro downloads the Wasm associated with this Contract at
									build time, generates a type-safe Rust client for it, and
									instantiates it with this Contract's ID at the call point.
									Your editor's autocomplete should show all available methods
									as well as their argument and return types.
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

					{!contract.is_stellar_asset_contract && (
						<SourceVerification
							validation={validation}
							wasmHref={
								hasWasm
									? `/wasms/${fullWasmName}/v/${contract.wasm_version}`
									: undefined
							}
						/>
					)}
				</>
			)}
		</main>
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
