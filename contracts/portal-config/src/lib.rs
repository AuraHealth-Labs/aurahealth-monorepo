//! AuraHealth Portal Config Contract
//!
//! Manages on-chain configuration for the AuraHealth internal portal.
//! Admin-controlled key/value store with feature flags and versioning.

#![no_std]

use soroban_sdk::{
    contract, contractimpl, contracttype, symbol_short,
    Address, Env, Map, String, Symbol,
};

// ── Storage keys ────────────────────────────────────────────────────────────

const ADMIN: Symbol = symbol_short!("ADMIN");
const VERSION: Symbol = symbol_short!("VERSION");
const CONFIG: Symbol = symbol_short!("CONFIG");
const FLAGS: Symbol = symbol_short!("FLAGS");

// ── Data types ───────────────────────────────────────────────────────────────

#[contracttype]
#[derive(Clone, Debug)]
pub struct PortalConfig {
    pub version: u32,
    pub entries: Map<String, String>,
}

#[contracttype]
#[derive(Clone, Debug)]
pub struct FeatureFlags {
    pub analytics: bool,
    pub notifications: bool,
    pub maintenance_mode: bool,
}

// ── Contract ─────────────────────────────────────────────────────────────────

#[contract]
pub struct PortalConfigContract;

#[contractimpl]
impl PortalConfigContract {
    /// Initialise the contract. Can only be called once.
    pub fn initialize(env: Env, admin: Address) {
        if env.storage().instance().has(&ADMIN) {
            panic!("already initialized");
        }

        env.storage().instance().set(&ADMIN, &admin);
        env.storage().instance().set(&VERSION, &1u32);

        let config: Map<String, String> = Map::new(&env);
        env.storage().instance().set(&CONFIG, &config);

        let flags = FeatureFlags {
            analytics: true,
            notifications: true,
            maintenance_mode: false,
        };
        env.storage().instance().set(&FLAGS, &flags);
    }

    // ── Admin ────────────────────────────────────────────────────────────────

    /// Transfer admin rights to a new address.
    pub fn transfer_admin(env: Env, new_admin: Address) {
        Self::require_admin(&env);
        env.storage().instance().set(&ADMIN, &new_admin);
    }

    pub fn get_admin(env: Env) -> Address {
        env.storage().instance().get(&ADMIN).unwrap()
    }

    // ── Config entries ───────────────────────────────────────────────────────

    /// Set a config key/value pair. Admin only.
    pub fn set_config(env: Env, key: String, value: String) {
        Self::require_admin(&env);
        let mut config: Map<String, String> = env
            .storage()
            .instance()
            .get(&CONFIG)
            .unwrap_or_else(|| Map::new(&env));
        config.set(key, value);
        env.storage().instance().set(&CONFIG, &config);
        Self::bump_version(&env);
    }

    /// Get a config value by key.
    pub fn get_config(env: Env, key: String) -> Option<String> {
        let config: Map<String, String> = env
            .storage()
            .instance()
            .get(&CONFIG)
            .unwrap_or_else(|| Map::new(&env));
        config.get(key)
    }

    /// Remove a config key. Admin only.
    pub fn remove_config(env: Env, key: String) {
        Self::require_admin(&env);
        let mut config: Map<String, String> = env
            .storage()
            .instance()
            .get(&CONFIG)
            .unwrap_or_else(|| Map::new(&env));
        config.remove(key);
        env.storage().instance().set(&CONFIG, &config);
        Self::bump_version(&env);
    }

    /// Return the full config map.
    pub fn get_all_config(env: Env) -> Map<String, String> {
        env.storage()
            .instance()
            .get(&CONFIG)
            .unwrap_or_else(|| Map::new(&env))
    }

    // ── Feature flags ────────────────────────────────────────────────────────

    /// Update feature flags. Admin only.
    pub fn set_flags(env: Env, flags: FeatureFlags) {
        Self::require_admin(&env);
        env.storage().instance().set(&FLAGS, &flags);
        Self::bump_version(&env);
    }

    pub fn get_flags(env: Env) -> FeatureFlags {
        env.storage()
            .instance()
            .get(&FLAGS)
            .unwrap_or(FeatureFlags {
                analytics: false,
                notifications: false,
                maintenance_mode: false,
            })
    }

    // ── Version ──────────────────────────────────────────────────────────────

    pub fn get_version(env: Env) -> u32 {
        env.storage().instance().get(&VERSION).unwrap_or(0)
    }

    // ── Internal helpers ─────────────────────────────────────────────────────

    fn require_admin(env: &Env) {
        let admin: Address = env.storage().instance().get(&ADMIN).unwrap();
        admin.require_auth();
    }

    fn bump_version(env: &Env) {
        let v: u32 = env.storage().instance().get(&VERSION).unwrap_or(0);
        env.storage().instance().set(&VERSION, &(v + 1));
    }
}

// ── Tests ─────────────────────────────────────────────────────────────────────

#[cfg(test)]
mod tests {
    use super::*;
    use soroban_sdk::{testutils::Address as _, Env, String};

    fn setup() -> (Env, Address, PortalConfigContractClient<'static>) {
        let env = Env::default();
        env.mock_all_auths();
        let contract_id = env.register_contract(None, PortalConfigContract);
        let client = PortalConfigContractClient::new(&env, &contract_id);
        let admin = Address::generate(&env);
        client.initialize(&admin);
        // SAFETY: env lives for the duration of the test
        let env: Env = unsafe { core::mem::transmute(env) };
        (env, admin, client)
    }

    #[test]
    fn test_initialize() {
        let (env, admin, client) = setup();
        assert_eq!(client.get_admin(), admin);
        assert_eq!(client.get_version(), 1);
    }

    #[test]
    fn test_set_and_get_config() {
        let (env, _admin, client) = setup();
        let key = String::from_str(&env, "api_url");
        let value = String::from_str(&env, "https://api.aurahealth.io");
        client.set_config(&key, &value);
        assert_eq!(client.get_config(&key), Some(value));
    }

    #[test]
    fn test_remove_config() {
        let (env, _admin, client) = setup();
        let key = String::from_str(&env, "temp_key");
        let value = String::from_str(&env, "temp_value");
        client.set_config(&key, &value);
        client.remove_config(&key);
        assert_eq!(client.get_config(&key), None);
    }

    #[test]
    fn test_feature_flags() {
        let (_env, _admin, client) = setup();
        let flags = client.get_flags();
        assert!(flags.analytics);
        assert!(flags.notifications);
        assert!(!flags.maintenance_mode);

        client.set_flags(&FeatureFlags {
            analytics: false,
            notifications: true,
            maintenance_mode: true,
        });
        let updated = client.get_flags();
        assert!(!updated.analytics);
        assert!(updated.maintenance_mode);
    }

    #[test]
    fn test_version_increments() {
        let (env, _admin, client) = setup();
        let v0 = client.get_version();
        client.set_config(
            &String::from_str(&env, "k"),
            &String::from_str(&env, "v"),
        );
        assert_eq!(client.get_version(), v0 + 1);
    }
}
