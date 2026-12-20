package sample

import com.expediagroup.graphql.generator.*
import com.expediagroup.graphql.generator.extensions.print
import com.expediagroup.graphql.generator.internal.extensions.domainName
import com.expediagroup.graphql.generator.internal.extensions.restoreDomainNames
import com.expediagroup.graphql.generator.internal.types.utils.validGraphQLNameRegex
import com.google.gson.Gson
import com.sun.net.httpserver.HttpServer
import graphql.GraphQL
import java.net.InetSocketAddress

data class 注文(
    val 番号: String, val 顧客: String, val 商品: String, val 数量: Int, val 単価: Int,
    val 状態: String, val 地域: String, val 時刻: String, val 種類: String
)

class Query(private val rows: List<注文>) {
    fun 注文一覧(検索: String): List<注文> = rows.filter { row ->
        listOf(row.番号, row.顧客, row.商品, row.地域).any { 検索 in it }
    }
}

private data class Request(val query: String, val variables: Map<String, String>?)

// This demo accepts one operation with string variables. Keep quoted data and comments literal.
private val tokens = Regex("\"\"\"(?:\\\\\"\"\"|(?!\"\"\")[\\s\\S])*+\"\"\"|\"(?:\\\\.|[^\"\\\\])*+\"|#[^\\r\\n]*|" + validGraphQLNameRegex.pattern)
private fun translate(source: String) = tokens.replace(source) {
    if (it.value.first() in "\"#") it.value else it.value.domainName()
}

private fun restore(value: Any?): Any? = when (value) {
    is Map<*, *> -> value.entries.associate { it.key.toString().restoreDomainNames() to restore(it.value) }
    is List<*> -> value.map(::restore)
    else -> value
}

fun main(args: Array<String>) {
    val gson = Gson()
    val rows = Query::class.java.getResourceAsStream("/orders.json")!!.bufferedReader().use {
        gson.fromJson(it, Array<注文>::class.java).toList()
    }
    val schema = toSchema(SchemaGeneratorConfig(supportedPackages = listOf("sample")), queries = listOf(TopLevelObject(Query(rows))))
    if ("--sdl" in args) {
        print(schema.print(includeDirectives = false))
        return
    }
    val engine = GraphQL.newGraphQL(schema).build()
    val port = System.getenv("KOTLIN_PORT")?.toInt() ?: 4312
    val server = HttpServer.create(InetSocketAddress("127.0.0.1", port), 0)
    server.createContext("/graphql") { exchange ->
        exchange.use {
            val (status, result) = try {
                require(exchange.requestMethod == "POST")
                val bytes = exchange.requestBody.readNBytes(65537)
                require(bytes.size <= 65536)
                val req = gson.fromJson(String(bytes, Charsets.UTF_8), Request::class.java)
                val execution = engine.execute { input ->
                    input.query(translate(req.query)).variables(req.variables.orEmpty().mapKeys { it.key.domainName() })
                }
                200 to restore(execution.toSpecification())
            } catch (error: Exception) {
                400 to mapOf("errors" to listOf(mapOf("message" to "Invalid request")))
            }
            val response = gson.toJson(result).toByteArray()
            exchange.responseHeaders.set("Content-Type", "application/json; charset=utf-8")
            exchange.sendResponseHeaders(status, response.size.toLong())
            exchange.responseBody.use { it.write(response) }
        }
    }
    server.start()
}
