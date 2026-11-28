---
description: Explain why setting desired-online does not guarantee a power grant, how to restart a tripped grid, and how assert_online checks actual draw.
duration: 10 min
exercise: fuel-generators-and-module-power.yaml
---

# Power: Desired state and granted power

## Learning objectives

- Distinguish a module's **desired state** from its **actual power grant**.
- Explain why an overloaded firm load trips the grid and requires an explicit owner restart.
- Choose between `set_desired_state`, `set_power_grid`, and `assert_online` when inspecting or updating a power request.

## Desired state is not a power grant

A module's **desired state** records whether it *wants* to be online. Its **power grant** is the draw the grid actually assigns to it after settling [Fuel](glossary:fuel) and checking capacity.

Calling [`grid_load::set_desired_state`](https://github.com/evefrontier/world-contracts/blob/e1eff82e84f89d4ed66bbcfd5949c9f3a817bd99/contracts/power/sources/grid_load.move#L173-L194) stores the module's desired flag, settles the grid against the Sui [Clock](glossary:clock), regrants power, and appends an owner requirement:

```move
grid_load::set_desired_state(entity, &mut req, module_id, true, clock);
entity.verify_owner(&mut req, owner_cap);
entity.complete_request(req);
```

- Setting `online` to `true` requests power for `module_id`; setting it to `false` withdraws the request.
- Inside [`power_grid::regrant`](https://github.com/evefrontier/world-contracts/blob/e1eff82e84f89d4ed66bbcfd5949c9f3a817bd99/contracts/power/sources/power_grid.move#L1228-L1239), firm loads are all-or-nothing: if total desired firm demand exceeds grid capacity, the grid **trips** (`on_at_last_settled = false`) and grants `0` to every module.

> **Example**
> A grid can supply `10 MW`. A firm module that needs `6 MW` fits and receives `6 MW`. If a firm module that needs `12 MW` is set to desired-online, its desired flag becomes `true`, but the grid trips and grants `0 MW`.

## Restarting a tripped grid

Turning off an excess load reduces demand so the remaining modules fit, but it does **not** automatically restart a tripped grid. The owner must explicitly switch the grid back on with [`power_grid::set_power_grid`](https://github.com/evefrontier/world-contracts/blob/e1eff82e84f89d4ed66bbcfd5949c9f3a817bd99/contracts/power/sources/power_grid.move#L409-L421):

```move
power_grid::set_power_grid(entity, &mut req, true, clock);
entity.verify_owner(&mut req, owner_cap);
entity.complete_request(req);
```

Both `set_desired_state` and `set_power_grid` append an owner requirement, so the transaction must verify the owner's [Capability](glossary:capability) (`owner_cap`) before calling `entity.complete_request(req)` on the [Entity](glossary:entity).

## Checking an actual grant

When another action depends on a module actually having power, it adds an `OnlineRequirement` to its request and checks it with [`grid_load::assert_online`](https://github.com/evefrontier/world-contracts/blob/e1eff82e84f89d4ed66bbcfd5949c9f3a817bd99/contracts/power/sources/grid_load.move#L199-L212):

```move
grid_load::assert_online(entity, req, clock);
```

`assert_online` settles fuel, regrants power, aborts if the grid is out of fuel (`EOutOfFuel`), and verifies that the module's actual granted draw is positive and meets the required draw kind and minimum size. Wanting to be online (`desired == true`) is not enough.

## Assumed preconditions

We make these assumptions so we can focus on **one code concept at a time** — the difference between desired state, grid restart, and actual grants — without mixing in grid installation, fuel-bay provisioning, or generator configuration code yet. The generated Move targets the `dev` branch of [World Contracts](glossary:world-contracts) ([`e1eff82e`](https://github.com/evefrontier/world-contracts/tree/e1eff82e84f89d4ed66bbcfd5949c9f3a817bd99)) and is uncompiled read-only source for inspection, not deployed on-chain. Passing a single call does not mean a full transaction succeeds on its own; the Workbench assumes:

- Power grid is installed on the Entity with a Shell aboard
- A compatible fueled bay and online generator supply `10 MW`
- The target firm module is already connected to the grid
- The caller passes a valid `Request` with the expected permit (`operate_grid` or `online`)

Use the **Workbench** panel to wire each power operation into the request, inspect the highlighted Move, and work through each step.
