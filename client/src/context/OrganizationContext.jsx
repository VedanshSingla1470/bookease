
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

import { getMyOrganizations } from "../services/organization.service";

const OrganizationContext = createContext(null);

function extractOrganizations(response) {
  const payload = response?.data ?? response;

  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.organizations)) return payload.organizations;
  if (Array.isArray(payload?.data)) return payload.data;

  return [];
}

export function OrganizationProvider({ children }) {
  const [organizations, setOrganizations] = useState([]);
  const [selectedOrganization, setSelectedOrganization] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadOrganizations = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await getMyOrganizations();
      const items = extractOrganizations(response);

      setOrganizations(items);

      setSelectedOrganization((current) => {
        if (
          current &&
          items.some((item) => item._id === current._id)
        ) {
          return items.find((item) => item._id === current._id);
        }

        return items[0] ?? null;
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load your organizations."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOrganizations();
  }, [loadOrganizations]);

  const value = {
    organizations,
    selectedOrganization,
    setSelectedOrganization,
    loading,
    error,
    refreshOrganizations: loadOrganizations,
  };

  return (
    <OrganizationContext.Provider value={value}>
      {children}
    </OrganizationContext.Provider>
  );
}

export function useOrganization() {
  const context = useContext(OrganizationContext);

  if (!context) {
    throw new Error(
      "useOrganization must be used inside OrganizationProvider"
    );
  }

  return context;
}
