plugins {
    kotlin("jvm") version "2.3.0"
    application
}
repositories { mavenCentral() }
kotlin {
    jvmToolchain(17)
    sourceSets.main {
        kotlin.srcDir("../../../domainql-kotlin/generator/graphql-kotlin-schema-generator/src/main/kotlin")
    }
}
dependencies {
    implementation(kotlin("reflect"))
    implementation("com.graphql-java:graphql-java:26.1")
    implementation("org.jetbrains.kotlinx:kotlinx-coroutines-reactive:1.10.2")
    implementation("io.github.classgraph:classgraph:4.8.184")
    implementation("org.slf4j:slf4j-simple:2.0.17")
    implementation("com.google.code.gson:gson:2.11.0")
}
application { mainClass.set("sample.MainKt") }
tasks.processResources { from("../orders.json") }
