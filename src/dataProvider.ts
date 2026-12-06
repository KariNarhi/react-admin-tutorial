import { fetchUtils, HttpError } from "react-admin";
import type { CreateResult, DataProvider } from "react-admin";

const apiUrl = "https://my.api.com";
const httpClient = fetchUtils.fetchJson;

const parseTotal = (headers: Headers) => {
  const contentRange = headers.get("content-range");
  if (!contentRange) {
    throw new HttpError(
      "The Content-Range header is missing in the HTTP Response. The simple REST data provider expects responses for lists of resources to contain this header with the total number of results to build the pagination.",
      500,
    );
  }
  const total = parseInt(contentRange.split("/").pop() ?? "", 10);
  if (Number.isNaN(total)) {
    throw new HttpError(
      `The Content-Range header "${contentRange}" does not contain a numeric total.`,
      500,
    );
  }
  return total;
};

const dataProvider: DataProvider = {
  getList: (resource, params) => {
    const { page, perPage } = params.pagination ?? { page: 1, perPage: 25 };
    const { field, order } = params.sort ?? { field: "id", order: "ASC" };
    const query = {
      sort: JSON.stringify([field, order]),
      range: JSON.stringify([(page - 1) * perPage, page * perPage - 1]),
      filter: JSON.stringify(params.filter ?? {}),
    };
    const url = `${apiUrl}/${resource}?${new URLSearchParams(query).toString()}`;

    return httpClient(url).then(({ headers, json }) => ({
      data: json,
      total: parseTotal(headers),
    }));
  },

  getOne: (resource, params) =>
    httpClient(`${apiUrl}/${resource}/${params.id}`).then(({ json }) => ({
      data: json,
    })),

  getMany: (resource, params) => {
    const query = {
      filter: JSON.stringify({ id: params.ids }),
    };
    const url = `${apiUrl}/${resource}?${new URLSearchParams(query).toString()}`;
    return httpClient(url).then(({ json }) => ({ data: json }));
  },

  getManyReference: (resource, params) => {
    const { page, perPage } = params.pagination;
    const { field, order } = params.sort;
    const query = {
      sort: JSON.stringify([field, order]),
      range: JSON.stringify([(page - 1) * perPage, page * perPage - 1]),
      filter: JSON.stringify({
        ...params.filter,
        [params.target]: params.id,
      }),
    };
    const url = `${apiUrl}/${resource}?${new URLSearchParams(query).toString()}`;

    return httpClient(url).then(({ headers, json }) => ({
      data: json,
      total: parseTotal(headers),
    }));
  },

  update: (resource, params) =>
    httpClient(`${apiUrl}/${resource}/${params.id}`, {
      method: "PUT",
      body: JSON.stringify(params.data),
    }).then(({ json }) => ({ data: json })),

  updateMany: (resource, params) => {
    const query = {
      filter: JSON.stringify({ id: params.ids }),
    };
    return httpClient(`${apiUrl}/${resource}?${new URLSearchParams(query).toString()}`, {
      method: "PUT",
      body: JSON.stringify(params.data),
    }).then(() => ({ data: params.ids }));
  },

  create: (resource, params) =>
    httpClient(`${apiUrl}/${resource}`, {
      method: "POST",
      body: JSON.stringify(params.data),
    }).then(({ json }) => ({
      data: { ...params.data, id: json.id } as CreateResult["data"],
    })),

  delete: (resource, params) =>
    httpClient(`${apiUrl}/${resource}/${params.id}`, {
      method: "DELETE",
    }).then(({ json }) => ({ data: json })),

  deleteMany: (resource, params) => {
    const query = {
      filter: JSON.stringify({ id: params.ids }),
    };
    return httpClient(`${apiUrl}/${resource}?${new URLSearchParams(query).toString()}`, {
      method: "DELETE",
    }).then(() => ({ data: params.ids }));
  },
};

export default dataProvider;
