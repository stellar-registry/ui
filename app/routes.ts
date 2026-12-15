import {
	type RouteConfig,
	index,
	prefix,
	route,
} from "@react-router/dev/routes"

export default [
	index("routes/home.tsx"),
	...prefix("contracts", [
		index("routes/contracts.tsx"),
		route(
			":channel?/:name",
			"routes/contractOverview.tsx",
			{ id: "contract" },
			[
				index("routes/contractDetails.tsx", { id: "contractDetails" }),
				route("versions", "routes/contractVersions.tsx", {
					id: "contractVersions",
				}),
				route("debugger", "routes/contractDebugger.tsx", {
					id: "contractDebugger",
				}),
			],
		),
	]),
	...prefix("wasms", [
		index("routes/wasms.tsx"),
		route(":channel?/:name", "routes/wasmOverview.tsx", { id: "wasm" }, [
			index("routes/wasmDetails.tsx", { id: `wasmDetails` }),
			route("versions", "routes/wasmVersions.tsx", { id: `wasmVersions` }),
			route("v/:version", "routes/wasmDetails.tsx", {
				id: `wasmVersionDetail`,
			}),
		]),
	]),
	...prefix("governance", [
		index("routes/governance.tsx"),
		route("add-contract", "routes/governanceAddContract.tsx"),
		route("add-wasm", "routes/governanceAddWasm.tsx"),
		route("add-account", "routes/governanceAddAccount.tsx"),
		route("new-subregistry", "routes/governanceNewSubregistry.tsx"),
	]),
	route("api/governance/pin", "routes/apiGovernancePin.tsx"),
	route("api/*", "routes/api.tsx"),
	route("*", "routes/404.tsx"),
] satisfies RouteConfig
