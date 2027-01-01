"use strict";

// ==========================================
// 1. STOP WORDS
// ==========================================

const STOP_WORDS = new Set(
    "a an the is are am was were be been being do does did can could would should will may might i me my you your we our they their it its this that these those of to for from in on at by with and or please tell about what which how".split(" ")
);


// ==========================================
// 2. TOKENIZATION
// ==========================================

function tokenize(text) {

    return (
        String(text)
            .normalize("NFKC")
            .toLowerCase()
            .match(/[\p{L}\p{N}]+/gu) || []
    ).filter(word => !STOP_WORDS.has(word));

}


// ==========================================
// 3. PARAPHRASE HANDLING
// ==========================================

const PARAPHRASES = [

    [
        /\b(?:send|give|take|bring)\b.{0,60}\bback\b/i,
        "product return policy"
    ],

    [
        /\bmoney\s+back\b/i,
        "refund policy"
    ],

    [
        /\bhow\s+much\b|\bcost\b/i,
        "price"
    ],

    [
        /\b(?:guarantee|guaranty)\b/i,
        "warranty"
    ],

    [
        /\b(?:broken|faulty|not working)\b/i,
        "defective product replacement"
    ],

    [
        /\b(?:wi-?fi|internet)\s+(?:setup|set up)\b/i,
        "broadband installation"
    ]

];


// ==========================================
// 4. QUERY EXPANSION
// ==========================================

function buildQueryVariants(question, rewrittenQuestion) {

    if (
        typeof question !== "string" ||
        !question.trim() ||
        question.length > 2000
    ) {

        throw new Error(
            "Question must contain 1 to 2000 characters"
        );

    }

    const original = question.trim();

    const variants = [original];


    const add = value => {

        if (
            typeof value !== "string" ||
            !value.trim() ||
            value.length > 2400
        ) {
            return;
        }

        const clean = value.trim();

        if (
            !variants.some(
                v => v.toLowerCase() === clean.toLowerCase()
            )
        ) {

            variants.push(clean);

        }

    };


    add(rewrittenQuestion);


    const base = variants[1] || original;


    const terms = PARAPHRASES
        .filter(([re]) =>

            re.test(base) ||
            re.test(original)

        )
        .map(([, value]) => value);


    if (terms.length) {

        add(base + " " + terms.join(" "));

    }


    return variants.slice(0, 3);

}


// ==========================================
// 5. NORMALIZE EMBEDDING VECTOR
// ==========================================

function unitVector(value) {

    if (
        !Array.isArray(value) &&
        !(
            ArrayBuffer.isView(value) &&
            typeof value.length === "number"
        )
    ) {

        return null;

    }

    if (!value.length) {
        return null;
    }

    let sum = 0;


    for (const number of value) {

        if (
            typeof number !== "number" ||
            !Number.isFinite(number)
        ) {

            return null;

        }

        sum += number * number;

    }


    if (!Number.isFinite(sum) || sum <= 0) {

        return null;

    }


    const norm = Math.sqrt(sum);


    return Array.from(
        value,
        number => number / norm
    );

}


// ==========================================
// 6. COSINE SIMILARITY
// ==========================================

function cosine(unitA, unitB) {

    let score = 0;

    for (let i = 0; i < unitA.length; i++) {

        score += unitA[i] * unitB[i];

    }

    return Math.max(
        -1,
        Math.min(1, score)
    );

}


// ==========================================
// 7. WORD FREQUENCY
// ==========================================

function frequencies(words) {

    const counts = new Map();

    for (const word of words) {

        counts.set(
            word,
            (counts.get(word) || 0) + 1
        );

    }

    return counts;

}


// ==========================================
// 8. NORMALIZE CONTENT
// ==========================================

function normalizeContent(content) {

    return content
        .normalize("NFKC")
        .trim()
        .toLowerCase()
        .replace(/\s+/g, " ");

}


// ==========================================
// 9. BM25 KEYWORD SCORING
// ==========================================

function scoreBM25(
    queryWords,
    document,
    documentFrequency,
    count,
    averageLength
) {

    let score = 0;

    const k1 = 1.2;

    const b = 0.75;


    for (const term of new Set(queryWords)) {

        const tf =
            document.frequencies.get(term) || 0;


        if (!tf) {
            continue;
        }


        const df =
            documentFrequency.get(term) || 0;


        const idf = Math.log(

            1 + (count - df + 0.5) /
            (df + 0.5)

        );


        const denominator =

            tf + k1 * (

                1 - b +

                b * document.length / averageLength

            );


        score +=

            idf * (tf * (k1 + 1)) /
            denominator;

    }


    return score;

}


// ==========================================
// 10. FORMAT SEARCH RESULTS
// ==========================================

function asResult(item) {

    const chunk = item.chunk;


    const knowledge =

        chunk.knowledgeId ??

        chunk.knowledge ??

        chunk.knowledgeBase;


    return {

        chunkId: chunk._id,

        knowledgeId: knowledge?._id ?? knowledge,

        content: chunk.content,

        chunkIndex: chunk.chunkIndex,

        score: item.semanticScore,

        lexicalScore: item.lexicalScore,

        hybridScore: item.hybridScore

    };

}


// ==========================================
// 11. HYBRID RANKING
// ==========================================

function rankHybridChunks({

    chunks,

    queryVariants,

    queryEmbeddings,

    threshold = 0.4,

    topK = 5,

    includeDiagnostics = false

}) {


    // Validate chunks

    if (!Array.isArray(chunks)) {

        throw new Error(
            "Chunks must be an array"
        );

    }


    // Validate threshold

    if (
        !Number.isFinite(threshold) ||
        threshold < -1 ||
        threshold > 1
    ) {

        throw new Error(
            "Invalid cosine similarity threshold"
        );

    }


    // Validate result limit

    if (
        !Number.isInteger(topK) ||
        topK < 1 ||
        topK > 50
    ) {

        throw new Error(
            "topK must be an integer between 1 and 50"
        );

    }


    // Validate query variants

    if (
        !Array.isArray(queryVariants) ||
        !queryVariants.length ||
        !queryVariants.every(
            q => typeof q === "string" && q.trim()
        ) ||
        !Array.isArray(queryEmbeddings) ||
        queryVariants.length !== queryEmbeddings.length
    ) {

        throw new Error(
            "A query embedding is required for every query variant"
        );

    }


    // Normalize query embeddings

    const queryVectors =
        queryEmbeddings.map(unitVector);


    if (
        queryVectors.some(
            v => !v ||
            v.length !== queryVectors[0]?.length
        )
    ) {

        throw new Error(
            "Invalid or inconsistent query embeddings"
        );

    }


    const documents = [];

    const seen = new Set();

    let invalidEmbeddings = 0;

    let duplicatesRemoved = 0;


    // Process knowledge chunks

    for (const chunk of chunks) {


        if (
            typeof chunk?.content !== "string" ||
            !chunk.content.trim()
        ) {

            continue;

        }


        const vector = unitVector(chunk.embedding);


        if (
            !vector ||
            vector.length !== queryVectors[0].length
        ) {

            invalidEmbeddings++;

            continue;

        }


        // Remove duplicate knowledge

        const normalized =
            normalizeContent(chunk.content);


        if (seen.has(normalized)) {

            duplicatesRemoved++;

            continue;

        }


        seen.add(normalized);


        const words = tokenize(chunk.content);


        documents.push({

            chunk,

            frequencies: frequencies(words),

            length: words.length,

            semanticScore: Math.max(

                ...queryVectors.map(

                    q => cosine(q, vector)

                )

            ),

            lexicalScore: 0,

            hybridScore: 0

        });

    }


    // Detect embedding problems

    if (
        chunks.length &&
        !documents.length &&
        invalidEmbeddings
    ) {

        throw new Error(
            "No usable chunk embeddings. Check model and backfill."
        );

    }


    // Calculate document frequency

    const df = new Map();

    let totalLength = 0;


    for (const doc of documents) {

        totalLength += doc.length;


        for (const term of doc.frequencies.keys()) {

            df.set(
                term,
                (df.get(term) || 0) + 1
            );

        }

    }


    const avgLength =

        totalLength /
        Math.max(1, documents.length) || 1;


    const queryWords = queryVariants.map(tokenize);


    // Calculate BM25 score

    for (const doc of documents) {

        doc.lexicalScore = Math.max(

            ...queryWords.map(words =>

                scoreBM25(

                    words,

                    doc,

                    df,

                    documents.length,

                    avgLength

                )

            )

        );

    }


    // Stable ranking for equal scores

    const tieBreak = (a, b) =>

        String(a.chunk._id ?? "")
            .localeCompare(
                String(b.chunk._id ?? "")
            );


    // Semantic ranking

    const semantic = [...documents].sort(

        (a, b) =>

            b.semanticScore - a.semanticScore ||

            tieBreak(a, b)

    );


    // Keyword ranking

    const lexical = documents

        .filter(doc => doc.lexicalScore > 0)

        .sort(

            (a, b) =>

                b.lexicalScore - a.lexicalScore ||

                b.semanticScore - a.semanticScore ||

                tieBreak(a, b)

        );


    // ==========================================
    // 12. RECIPROCAL RANK FUSION
    // ==========================================

    const RRF_K = 60;


    // 75% semantic ranking weight

    semantic.forEach((doc, i) => {

        doc.hybridScore +=

            0.75 / (RRF_K + i + 1);

    });


    // 25% keyword ranking weight

    lexical.forEach((doc, i) => {

        doc.hybridScore +=

            0.25 / (RRF_K + i + 1);

    });


    // Sort by hybrid score

    const ranked = [...documents].sort(

        (a, b) =>

            b.hybridScore - a.hybridScore ||

            b.semanticScore - a.semanticScore ||

            tieBreak(a, b)

    );


    // ==========================================
    // 13. RELEVANCE FILTERING
    // ==========================================

    const results = ranked

        .filter(

            doc => doc.semanticScore >= threshold

        )

        .slice(0, topK)

        .map(asResult);


    // ==========================================
    // 14. FINAL SEARCH RESPONSE
    // ==========================================

    return {

        hasRelevantKnowledge: results.length > 0,

        bestScore: semantic[0]?.semanticScore ?? 0,

        threshold,

        totalScanned: chunks.length,

        totalResults: results.length,

        results,

        ...(includeDiagnostics ? {

            diagnostics: {

                queryVariants,

                invalidEmbeddings,

                duplicatesRemoved,

                candidates: ranked
                    .slice(0, topK)
                    .map(asResult)

            }

        } : {})

    };

}


// ==========================================
// 15. MAIN HYBRID SEARCH FUNCTION
// ==========================================

async function runHybridSearch({

    chunks,

    question,

    rewrittenQuestion,

    getEmbedding,

    threshold = 0.4,

    topK = 5,

    includeDiagnostics = false

}) {


    if (typeof getEmbedding !== "function") {

        throw new Error(
            "Provide your existing embedding function"
        );

    }


    // Generate alternative queries

    const queryVariants = buildQueryVariants(

        question,

        rewrittenQuestion

    );


    const queryEmbeddings = [];


    // Generate embeddings for every query

    for (const query of queryVariants) {

        const embedding = await getEmbedding(query);

        queryEmbeddings.push(embedding);

    }


    // Execute hybrid ranking

    return rankHybridChunks({

        chunks,

        queryVariants,

        queryEmbeddings,

        threshold,

        topK,

        includeDiagnostics

    });

}


// ==========================================
// 16. EXPORT FUNCTIONS
// ==========================================

module.exports = {

    buildQueryVariants,

    rankHybridChunks,

    runHybridSearch

};