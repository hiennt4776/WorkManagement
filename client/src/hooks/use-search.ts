
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback } from "react";
import { decodeBase64, decodeURL, encodeBase64, encodeURL } from "@/lib/encoder";

export function useSearch() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const queries = searchParams.get("q")
  const getQuery = useCallback(
    (name: string) => {
      // decode query
      if (!queries) return undefined
      const decodedQueries = decodeBase64(queries)

      // get value according to name. Query syntax: n1=v1&n2=v2...
      const array = Array.from(decodedQueries.matchAll(/(?<name>[^&]+)=(?<value>[^&]+)/g))
      const foundItem = array.find(item => name === item.groups?.["name"])
      if (!foundItem?.groups) return undefined
      return decodeURL(foundItem.groups["value"])
    },
    [queries]
  )
  const addSearchParam = useCallback(
    (name: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString())
      params.set(name, value)

      router.push(`${pathname}?${params.toString()}`)
    },
    [searchParams]
  )
  const addQuery = useCallback(
    (params: { name: string, value: string }[]) => {
      // the same as addSearchParam but only updating param named "q"
      const newParams = new URLSearchParams(searchParams.toString())
      // decode query
      const decodedQueries = queries ? decodeBase64(queries) : ''
      // update query
      const parsedQuery = parseQuery(decodedQueries)
      params.forEach(param => {
        parsedQuery[param.name] = param.value
      })

      // encode query
      const newQueries = Object.keys(parsedQuery).map(key => `${key}=${encodeURL(parsedQuery[key])}`).join('&')
      newParams.set('q', encodeBase64(newQueries))
      router.push(`${pathname}?${newParams.toString()}`)
    },
    [queries, searchParams, router]
  )
  return {
    searchParams,
    addSearchParam,
    getQuery,
    addQuery
  }
}

function parseQuery(query: string): Record<string, string> {
  const array = Array.from(query.matchAll(/(?<name>[^&]+)=(?<value>[^&]+)/g))
  const result = {}
  array.forEach((item) => {
    const key = item.groups?.['name']
    const value = item.groups?.['value']
    if (key && value)
      Object.assign(result, {
        [key]: value
      })
  })
  return result
}


