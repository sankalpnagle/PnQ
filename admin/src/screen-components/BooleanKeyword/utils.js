import * as XLSX from "xlsx";
import { KEYWORD_COLORS, SYNTAX_HIGHLIGHT_COLORS } from "../../constants/colors";

const syntaxRules = {
  operators: {
    boolean: ["AND", "OR", "NOT", "&&", "||", "!"],
    comparison: [":", "=", "<=", ">=", "<", ">"],
    range: ["TO"],
    proximity: ["~"],
    boost: ["^"],
    wildcard: ["*", "?"],
  },
  specialCharacters: [
    "+",
    "-",
    "=",
    "&&",
    "||",
    ">",
    "<",
    "!",
    "(",
    ")",
    "{",
    "}",
    "[",
    "]",
    "^",
    '"',
    "~",
    "*",
    "?",
    ":",
    "\\",
    "/",
  ],
  escapeCharacter: "\\",
  fieldModifiers: ["_exists_", "_missing_"],
  reserved: [
    "_exists_",
    "_missing_",
    "_cache",
    "_type",
    "_doc",
    "_field_names",
    "_id",
    "_index",
    "_routing",
    "_source",
    "_version",
  ],
};
export const validateQuery = (inputQuery, setIsValid, setError) => {
  try {
    const errors = [];

    // Check basic syntax
    // 1. Parentheses matching
    const openParens = (inputQuery.match(/\(/g) || []).length;
    const closeParens = (inputQuery.match(/\)/g) || []).length;
    if (openParens !== closeParens) {
      errors.push("Unmatched parentheses");
    }

    // 2. Quotes matching
    const quotes = (inputQuery.match(/(?<!\\)"/g) || []).length;
    if (quotes % 2 !== 0) {
      errors.push("Unmatched quotes");
    }

    // 3. Valid boolean operators
    // First, find all quoted strings to exclude them from boolean operator checking
    const quotedStrings = [];
    const quoteRegexForBool = /"([^"]+)"/g;
    let quoteMatchForBool;
    while ((quoteMatchForBool = quoteRegexForBool.exec(inputQuery)) !== null) {
      quotedStrings.push({
        start: quoteMatchForBool.index,
        end: quoteMatchForBool.index + quoteMatchForBool[0].length
      });
    }

    // Check for boolean operators, but skip those inside quoted strings
    const booleanOperatorPattern = /\b(and|or|not)\b/gi;
    let boolMatch;
    while ((boolMatch = booleanOperatorPattern.exec(inputQuery)) !== null) {
      const operatorStart = boolMatch.index;
      const operatorEnd = operatorStart + boolMatch[0].length;
      const operator = boolMatch[0];

      // Check if this operator is inside a quoted string
      const isInsideQuote = quotedStrings.some(
        ({ start, end }) => operatorStart >= start && operatorEnd <= end
      );

      // Check if it's attached to ++ operator (like ++"not something")
      const beforeOperator = inputQuery.substring(Math.max(0, operatorStart - 10), operatorStart);
      const hasPlusPlusBefore = /\+\+\s*$/.test(beforeOperator.trim());

      // Only validate if it's a standalone boolean operator (not in quotes, not uppercase, not attached to ++)
      if (
        !isInsideQuote &&
        !hasPlusPlusBefore &&
        !syntaxRules.operators.boolean.includes(operator) &&
        ["and", "or", "not"].includes(operator.toLowerCase())
      ) {
        errors.push(`Boolean operator ${operator} should be uppercase`);
      }
    }

    // 4. Range syntax validation
    const ranges = inputQuery.match(/[\[\{].+TO.+[\]\}]/g) || [];
    ranges.forEach((range) => {
      if (!range.match(/[\[\{][^\[\]\{\}]+TO[^\[\]\{\}]+[\]\}]/)) {
        errors.push(
          "Invalid range syntax. Use format: [min TO max] or {min TO max}"
        );
      }
    });

    // 5. Field name validation
    const fieldPattern = /([a-zA-Z_][a-zA-Z0-9._-]*)\s*:/g;
    let match;
    while ((match = fieldPattern.exec(inputQuery)) !== null) {
      const fieldName = match[1];
      if (syntaxRules.reserved.includes(fieldName)) {
        errors.push(`'${fieldName}' is a reserved field name`);
      }
    }

    // 6. Boost value validation
    const boostValues = inputQuery.match(/\^-?\d+\.?\d*/g) || [];
    boostValues.forEach((boost) => {
      const value = parseFloat(boost.substring(1));
      if (value <= 0) {
        errors.push("Boost values must be positive numbers");
      }
    });

    // 7. Proximity search validation
    const proximitySearches = inputQuery.match(/"[^"]+"\s*~\s*\d+/g) || [];
    proximitySearches.forEach((prox) => {
      const value = parseInt(prox.split("~")[1]);
      if (isNaN(value) || value < 0) {
        errors.push("Proximity values must be positive integers");
      }
    });

    // 8. Wildcard validation
    if (inputQuery.match(/^\*/) || inputQuery.match(/^\?/)) {
      errors.push(
        "Leading wildcards are not recommended (high performance impact)"
      );
    }

    // 9. Validate keywords with special characters (-, &) must use ++ operator
    // Special characters that require ++ operator: ["-", "_", "&", "/", ".", "'", "#", "+", "@", "~"]
    // Keywords containing '-' or '&' must be prefixed with ++ for case-sensitive search
    // NEAR/x operator should not be affected by this rule

    const specialCharsRequiringPlusPlus = ["-", "&"];

    // Helper function to check if a quoted string or keyword is part of a NEAR operation
    const isInNearOperation = (query, startPos, endPos) => {
      // Look for NEAR pattern in a window around the position
      const windowSize = 100;
      const startWindow = Math.max(0, startPos - windowSize);
      const endWindow = Math.min(query.length, endPos + windowSize);
      const context = query.substring(startWindow, endWindow);

      // Calculate relative positions in context
      const relativeStart = startPos - startWindow;
      const relativeEnd = endPos - startWindow;

      // Check if there's a NEAR/x pattern before or after the position
      const beforePos = context.substring(0, relativeStart);
      const afterPos = context.substring(relativeEnd);

      // Pattern: NEAR/ followed by digits (case-insensitive), possibly with spaces
      // Check for pattern like: "word" NEAR/5 or NEAR/5 "word"
      const nearPatternAfter = /\bNEAR\/\d+\b/i;
      const nearPatternBefore = /\bNEAR\/\d+\b/i;

      // More precise: check if NEAR/ follows the position or precedes it
      // After: position followed by whitespace and NEAR/ or position is followed by NEAR/
      const hasNearAfter = nearPatternAfter.test(afterPos.trim());
      // Before: NEAR/ followed by whitespace and position
      const hasNearBefore = nearPatternBefore.test(beforePos.trim());

      return hasNearAfter || hasNearBefore;
    };

    // Helper function to check if ++ operator exists before a position
    const hasPlusPlusBefore = (query, position) => {
      if (position <= 0) return false;

      // Look backwards up to 30 characters to find ++
      const lookback = Math.min(30, position);
      const before = query.substring(position - lookback, position);

      // Remove trailing whitespace and check if it ends with ++
      // Also account for cases where ++ is followed by whitespace
      const trimmedBefore = before.trim();

      // Check if ends with ++ (possibly with trailing whitespace in original)
      // Match pattern: ++ at the end, optionally with whitespace before position
      return /\+\+\s*$/.test(trimmedBefore);
    };

    // Find all quoted strings with their exact positions
    const quoteRegex = /"([^"]+)"/g;
    const quotedMatches = [];
    let quoteMatch;
    while ((quoteMatch = quoteRegex.exec(inputQuery)) !== null) {
      quotedMatches.push({
        fullMatch: quoteMatch[0],
        content: quoteMatch[1],
        startIndex: quoteMatch.index,
        endIndex: quoteMatch.index + quoteMatch[0].length
      });
    }

    // Validate each quoted string
    quotedMatches.forEach(({ content, startIndex, endIndex }) => {
      // Skip if it's part of a NEAR operation
      if (isInNearOperation(inputQuery, startIndex, endIndex)) {
        return;
      }

      // Check if content contains special characters requiring ++
      const hasSpecialChar = specialCharsRequiringPlusPlus.some(char => content.includes(char));

      if (hasSpecialChar) {
        // Check if ++ exists before this quoted string
        if (!hasPlusPlusBefore(inputQuery, startIndex)) {
          const specialChar = specialCharsRequiringPlusPlus.find(c => content.includes(c));
          errors.push(
            `Keyword "${content}" contains '${specialChar}' and must be used with ++ operator (e.g., ++"${content}")`
          );
        }
      }
    });

    // Find and validate unquoted keywords
    // We need to process the query while skipping quoted sections
    const unquotedSegments = [];
    let lastPos = 0;

    // Collect unquoted segments
    quotedMatches.forEach(({ startIndex, endIndex }) => {
      if (startIndex > lastPos) {
        unquotedSegments.push({
          text: inputQuery.substring(lastPos, startIndex),
          start: lastPos,
          end: startIndex
        });
      }
      lastPos = endIndex;
    });

    // Add remaining text after last quote
    if (lastPos < inputQuery.length) {
      unquotedSegments.push({
        text: inputQuery.substring(lastPos),
        start: lastPos,
        end: inputQuery.length
      });
    }

    // If no quotes, process entire query
    if (quotedMatches.length === 0) {
      unquotedSegments.push({
        text: inputQuery,
        start: 0,
        end: inputQuery.length
      });
    }

    // Reserved keywords that don't need quotes
    const reservedKeywordsSet = new Set([
      "AND", "OR", "NOT", "TO", "NEAR",
      "_exists_", "_missing_", "_cache", "_type", "_doc",
      "_field_names", "_id", "_index", "_routing", "_source", "_version"
    ]);

    // Helper to check if a word is a reserved keyword
    const isReservedKeyword = (word) => {
      if (!word) return false;
      const upperWord = word.toUpperCase();
      if (reservedKeywordsSet.has(upperWord)) return true;
      if (/^NEAR\/\d+$/i.test(word)) return true;
      return false;
    };

    // Process each unquoted segment
    unquotedSegments.forEach(({ text, start }) => {
      // Tokenize: split by whitespace and operators, but keep separators
      const tokenPattern = /(\s+|AND|OR|NOT|&&|\|\||!|\(|\)|:|\+\+|"|~|\^|TO\b)/i;
      const tokens = text.split(tokenPattern).filter(t => t.length > 0);

      tokens.forEach((token, tokenIndex) => {
        const trimmedToken = token.trim();

        // Skip empty tokens, operators, parentheses, quotes, ++
        if (!trimmedToken ||
          syntaxRules.operators.boolean.includes(trimmedToken.toUpperCase()) ||
          trimmedToken.match(/^[()]$/) ||
          trimmedToken === "++" ||
          trimmedToken === '"' ||
          trimmedToken.match(/^\s*$/)) {
          return;
        }

        // Skip field names (contain colon but not at start)
        if (trimmedToken.includes(":") && !trimmedToken.startsWith(":")) {
          return;
        }

        // Skip if token already starts with ++
        if (trimmedToken.startsWith("++")) {
          return;
        }

        // Skip reserved keywords
        if (isReservedKeyword(trimmedToken)) {
          return;
        }

        // Check if token contains special characters requiring ++
        if (specialCharsRequiringPlusPlus.some(char => trimmedToken.includes(char))) {
          // Calculate actual position in query
          let tokenPosInSegment = 0;
          for (let i = 0; i < tokenIndex; i++) {
            tokenPosInSegment += tokens[i].length;
          }
          const tokenPosInQuery = start + tokenPosInSegment;

          // Skip if in NEAR operation (check surrounding context)
          if (isInNearOperation(inputQuery, tokenPosInQuery, tokenPosInQuery + trimmedToken.length)) {
            return;
          }

          // Check if previous token is ++
          let hasPlusPlus = false;

          // Look backwards for ++
          for (let i = tokenIndex - 1; i >= 0; i--) {
            const prevToken = tokens[i].trim();
            if (prevToken === "++") {
              hasPlusPlus = true;
              break;
            }
            // Stop if we hit a non-whitespace token that's not ++
            if (prevToken && !prevToken.match(/^\s*$/)) {
              break;
            }
          }

          // Also check if ++ exists before this segment
          if (!hasPlusPlus && start > 0) {
            hasPlusPlus = hasPlusPlusBefore(inputQuery, start);
          }

          if (!hasPlusPlus) {
            const specialChar = specialCharsRequiringPlusPlus.find(c => trimmedToken.includes(c));
            errors.push(
              `Keyword "${trimmedToken}" contains '${specialChar}' and must be used with ++ operator (e.g., ++"${trimmedToken}")`
            );
          }
        }

        // Check for unquoted unreserved keywords (should be in quotes)
        // Only check if it's a valid keyword (contains letters, not just numbers)
        if (/^[a-zA-Z][a-zA-Z0-9_.-]*$/.test(trimmedToken) && /[a-zA-Z]/.test(trimmedToken)) {
          // Check if it's part of a field pattern (fieldName:)
          const afterToken = text.substring(
            tokens.slice(0, tokenIndex + 1).join('').length
          );
          const isFieldPattern = /^\s*:/.test(afterToken);

          // Check if it's just numbers
          const isOnlyNumbers = /^\d+$/.test(trimmedToken);

          // If it's a valid keyword that's not reserved, not a field, and not just numbers
          if (!isFieldPattern && !isOnlyNumbers) {
            // Calculate actual position in query
            let tokenPosInSegment = 0;
            for (let i = 0; i < tokenIndex; i++) {
              tokenPosInSegment += tokens[i].length;
            }
            const tokenPosInQuery = start + tokenPosInSegment;

            // Check if it's in a NEAR operation
            if (!isInNearOperation(inputQuery, tokenPosInQuery, tokenPosInQuery + trimmedToken.length)) {
              errors.push(
                `Keyword "${trimmedToken}" should be in quotes (e.g., "${trimmedToken}")`
              );
            }
          }
        }
      });
    });

    setIsValid(errors.length === 0);
    setError(errors.join(". "));
  } catch (e) {
    setIsValid(false);
    setError("Invalid query syntax");
  }
};

export const generateSuggestions = (inputQuery, cursorPos, setSuggestions) => {
  const suggestions = [];
  const beforeCursor = inputQuery.substring(0, cursorPos);
  const words = beforeCursor.split(/\s+/);
  const currentWord = words[words.length - 1] || "";

  // Field suggestions
  if (currentWord.endsWith(":")) {
    suggestions.push(
      '"exact phrase"',
      "[min TO max]",
      "{min TO max}",
      "*wildcard*",
      "/regex/",
      ">value",
      ">=value",
      "<value",
      "<=value"
    );
  }

  // Boolean operator suggestions
  const previousWord = words[words.length - 2] || "";
  if (
    previousWord &&
    !syntaxRules.operators.comparison.includes(previousWord)
  ) {
    syntaxRules.operators.boolean.forEach((op) => {
      if (op.toLowerCase().startsWith(currentWord.toLowerCase())) {
        suggestions.push(op);
      }
    });
  }

  // Wildcard and fuzzy suggestions
  if (
    currentWord.length > 2 &&
    !currentWord.includes("*") &&
    !currentWord.includes("?")
  ) {
    suggestions.push(
      `${currentWord}*`,
      `*${currentWord}*`,
      `${currentWord}~1`,
      `${currentWord}~2`
    );
  }

  // Range suggestions
  if (currentWord.match(/^\d+$/)) {
    suggestions.push(
      `[${currentWord} TO *]`,
      `{${currentWord} TO *}`,
      `[* TO ${currentWord}]`,
      `{* TO ${currentWord}}`
    );
  }

  setSuggestions(suggestions);
};

export const generateAutoQuery = (formValues) => {
  const { companyName, ceo, products, keyPeoples, companyKeywords } =
    formValues;

  // Ensure companyName is always present
  if (!companyName) {
    throw new Error("Company name is required for generating a query.");
  }

  // Helper function to wrap terms in quotes for exact match
  const quote = (term) => `"${term.trim()}"`;

  // Start with the company name
  let query = `++${quote(companyName)}`;

  // Collect optional conditions to be combined with OR
  const conditions = [];

  // Add CEO condition
  if (ceo) {
    conditions.push(`(${quote(companyName)} AND ${quote(ceo)})`);
  }

  // Add Products condition
  if (products) {
    conditions.push(`(${quote(companyName)} AND ${quote(products)})`);
  }

  // Combine keyPeoples and companyKeywords into one OR group
  const additionalConditions = [];

  if (keyPeoples) {
    const keyPeoplesArray = keyPeoples
      .split(",")
      .map((person) => quote(person.trim()));
    additionalConditions.push(...keyPeoplesArray);
  }

  if (companyKeywords) {
    const keywordsArray = companyKeywords
      .split(",")
      .map((keyword) => quote(keyword.trim()));
    additionalConditions.push(...keywordsArray);
  }

  // Only add the combined OR group if there are any key people or keywords
  if (additionalConditions.length > 0) {
    conditions.push(
      `(${quote(companyName)} AND (${additionalConditions.join(" OR ")}))`
    );
  }

  // Combine all conditions with OR
  if (conditions.length > 0) {
    query += ` OR ${conditions.join(" OR ")}`;
  }

  return query;
};

// Transform MongoDB response to Elastic format
export const transformToElasticFormat = (mongoResponse) => {
  try {
    const { document } = mongoResponse;
    const { companyInfo, booleanInfo } = document;

    // Extract company information
    const companyId = companyInfo?.companyId;
    const companyName = companyInfo?.companyName;

    if (!companyId || !companyName) {
      throw new Error("Missing required company information");
    }

    // Build translations object from includeQuery
    const translations = {};
    let originalQuery = "";

    if (booleanInfo?.includeQuery && Array.isArray(booleanInfo.includeQuery)) {
      booleanInfo.includeQuery.forEach((queryItem) => {
        if (queryItem.langId && queryItem.query && queryItem.isValid === "Y") {
          translations[queryItem.langId] = queryItem.query;

          // Use English query as originalQuery if available
          if (queryItem.langId === "en") {
            originalQuery = queryItem.query;
          }
        }
      });
    }

    // If no English query found, use the first valid query as original
    if (!originalQuery && Object.keys(translations).length > 0) {
      originalQuery = Object.values(translations)[0];
    }

    // Build Elastic format
    const elasticFormat = {
      companyId,
      companyName,
      originalQuery: originalQuery || "",
      translations,
      index_name: "testindex", // Default index name
      delete_existing: true,
    };

    return elasticFormat;
  } catch (error) {
    console.error("Error transforming to Elastic format:", error);
    throw new Error(`Failed to transform data: ${error.message}`);
  }
};

/**
 * Export boolean keywords data with all language variations to XLSX
 * @param {Array} data - Array of boolean keyword data objects
 * @param {Function} snack - Snackbar notification function
 * @param {String} selectedClient - Selected client ID for filename
 * @returns {void}
 */
/**
 * Parse query string and identify matching bracket pairs with colors, reserved keywords, and quoted strings
 * @param {string} query - The query string to parse
 * @returns {Array} Array of objects with {text, color, isBracket, bracketLevel, isReserved, isQuoted}
 */
export const parseBracketsWithColors = (query) => {
  if (!query) return [];

  // Dark green color for reserved keywords
  // Dark green color for reserved keywords
  const RESERVED_KEYWORD_COLOR = SYNTAX_HIGHLIGHT_COLORS.reserved; // Dark green

  // Darker palette for bracket levels (max 10 levels)
  const bracketColors = SYNTAX_HIGHLIGHT_COLORS.brackets;

  // All reserved keywords (case-insensitive matching, but display as found)
  const reservedKeywords = new Set([
    "AND", "OR", "NOT", "TO", "NEAR",
    "_exists_", "_missing_", "_cache", "_type", "_doc",
    "_field_names", "_id", "_index", "_routing", "_source", "_version"
  ]);

  const result = [];
  const stack = []; // Stack to track opening brackets
  let bracketLevel = -1;
  let bracketColorCounter = 0; // ensures each bracket pair gets a distinct color, not just by depth

  // First, identify all quoted strings and their positions
  const quotedRanges = [];
  const quoteRegex = /"([^"]*)"/g;
  let quoteMatch;
  while ((quoteMatch = quoteRegex.exec(query)) !== null) {
    quotedRanges.push({
      start: quoteMatch.index,
      end: quoteMatch.index + quoteMatch[0].length,
      content: quoteMatch[1],
      fullMatch: quoteMatch[0]
    });
  }

  // Helper to check if position is inside a quoted string
  const isInsideQuote = (pos) => {
    return quotedRanges.some(range => pos >= range.start && pos < range.end);
  };

  // Helper to find quoted range at position
  const getQuoteRange = (pos) => {
    return quotedRanges.find(range => pos >= range.start && pos < range.end);
  };

  // Helper to check if a word is a reserved keyword (case-insensitive)
  const isReservedKeyword = (word) => {
    if (!word) return false;
    const upperWord = word.toUpperCase();
    // Check exact match
    if (reservedKeywords.has(upperWord)) return true;
    // Check NEAR/x pattern
    if (/^NEAR\/\d+$/i.test(word)) return true;
    return false;
  };

  // Helper to check if text matches field:value pattern
  const isFieldPattern = (text, startPos) => {
    // Pattern: word characters, dots, underscores, hyphens followed by colon
    const fieldPattern = /^([a-zA-Z_][a-zA-Z0-9._-]*)\s*:/;
    const match = text.match(fieldPattern);
    if (match) {
      const fieldName = match[1];
      // Check if it's not inside a quote
      if (!isInsideQuote(startPos)) {
        return { isField: true, fieldName, matchLength: match[0].length };
      }
    }
    return { isField: false };
  };

  // Build a map of positions to elements (priority: quotes > brackets > fields > reserved)
  const positionMap = new Map();

  // Mark quoted ranges as processed
  const processedRanges = new Set();
  quotedRanges.forEach(range => {
    for (let j = range.start; j < range.end; j++) {
      processedRanges.add(j);
    }
    positionMap.set(range.start, {
      type: 'quote',
      start: range.start,
      end: range.end,
      content: range.content,
      fullMatch: range.fullMatch
    });
  });

  // Add brackets (outside quotes, not overlapping with quotes)
  for (let i = 0; i < query.length; i++) {
    if (!processedRanges.has(i) && (query[i] === '(' || query[i] === ')')) {
      if (!positionMap.has(i)) {
        positionMap.set(i, {
          type: 'bracket',
          position: i,
          char: query[i]
        });
      }
    }
  }

  // Add field patterns (outside quotes, not overlapping)
  for (let i = 0; i < query.length; i++) {
    if (!processedRanges.has(i)) {
      const remainingText = query.substring(i);
      const fieldCheck = isFieldPattern(remainingText, i);
      if (fieldCheck.isField) {
        // Check if this range overlaps with any existing element
        let overlaps = false;
        for (let j = i; j < i + fieldCheck.matchLength; j++) {
          if (positionMap.has(j) || processedRanges.has(j)) {
            overlaps = true;
            break;
          }
        }
        if (!overlaps) {
          positionMap.set(i, {
            type: 'field',
            start: i,
            end: i + fieldCheck.matchLength,
            fieldName: fieldCheck.fieldName,
            matchLength: fieldCheck.matchLength
          });
          // Mark field range as processed
          for (let j = i; j < i + fieldCheck.matchLength; j++) {
            processedRanges.add(j);
          }
        }
      }
    }
  }

  // Add reserved keywords (outside quotes, not overlapping, at word boundaries)
  for (let i = 0; i < query.length; i++) {
    if (!processedRanges.has(i)) {
      const remainingText = query.substring(i);

      // Check for NEAR/x pattern first
      const nearMatch = remainingText.match(/^(NEAR\/\d+)/i);
      if (nearMatch) {
        const keyword = nearMatch[1];
        const beforeChar = i > 0 ? query[i - 1] : ' ';
        if ((/\s|\(|\)|:/.test(beforeChar) || i === 0) && !positionMap.has(i)) {
          // Check if range overlaps
          let overlaps = false;
          for (let j = i; j < i + keyword.length; j++) {
            if (processedRanges.has(j)) {
              overlaps = true;
              break;
            }
          }
          if (!overlaps) {
            positionMap.set(i, {
              type: 'reserved',
              start: i,
              end: i + keyword.length,
              keyword: keyword
            });
            // Mark as processed
            for (let j = i; j < i + keyword.length; j++) {
              processedRanges.add(j);
            }
          }
        }
      } else {
        // Check for other reserved keywords
        for (const keyword of reservedKeywords) {
          if (keyword === 'NEAR') continue;
          const regex = new RegExp(`^\\b(${keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})\\b`, 'i');
          const match = remainingText.match(regex);
          if (match) {
            const matchedKeyword = match[1];
            const beforeChar = i > 0 ? query[i - 1] : ' ';
            if ((/\s|\(|\)|:/.test(beforeChar) || i === 0) && !positionMap.has(i)) {
              // Check if range overlaps
              let overlaps = false;
              for (let j = i; j < i + matchedKeyword.length; j++) {
                if (processedRanges.has(j)) {
                  overlaps = true;
                  break;
                }
              }
              if (!overlaps) {
                positionMap.set(i, {
                  type: 'reserved',
                  start: i,
                  end: i + matchedKeyword.length,
                  keyword: matchedKeyword
                });
                // Mark as processed
                for (let j = i; j < i + matchedKeyword.length; j++) {
                  processedRanges.add(j);
                }
                break;
              }
            }
          }
        }
      }
    }
  }

  // Identify unquoted unreserved keywords that should be in quotes
  const unquotedKeywords = [];
  const allProcessedPositions = new Set([...processedRanges, ...Array.from(positionMap.keys())]);

  for (let i = 0; i < query.length; i++) {
    if (!allProcessedPositions.has(i)) {
      const char = query[i];

      // Skip whitespace, operators, and special characters
      if (/\s|\(|\)|:|\+|-|&|\||!|~|\^|\[|\]|\{|\}|\*|\?|"|'/.test(char)) {
        continue;
      }

      // Check if this is the start of a word (after whitespace, bracket, or at start)
      const beforeChar = i > 0 ? query[i - 1] : ' ';
      const isWordStart = /\s|\(|\)|:/.test(beforeChar) || i === 0;

      if (isWordStart && /[a-zA-Z]/.test(char)) {
        // Extract the word (alphanumeric with underscores, dots, hyphens)
        const remainingText = query.substring(i);
        const wordMatch = remainingText.match(/^([a-zA-Z][a-zA-Z0-9_.-]*)/);

        if (wordMatch) {
          const word = wordMatch[1];
          const wordEnd = i + word.length;

          // Check if any part of this word is already processed
          let isProcessed = false;
          for (let j = i; j < wordEnd; j++) {
            if (allProcessedPositions.has(j)) {
              isProcessed = true;
              break;
            }
          }

          if (isProcessed) {
            i = wordEnd - 1;
            continue;
          }

          // Check if it's a reserved keyword
          const upperWord = word.toUpperCase();
          const isReserved = reservedKeywords.has(upperWord) ||
            /^NEAR\/\d+$/i.test(word);

          // Check if it's part of a field pattern (fieldName:)
          const afterWord = query.substring(wordEnd);
          const isFieldPattern = /^\s*:/.test(afterWord);

          // Check if it's just numbers
          const isOnlyNumbers = /^\d+$/.test(word);

          // If it's a valid unquoted keyword (not reserved, not field, not just numbers, contains letters)
          if (!isReserved && !isFieldPattern && !isOnlyNumbers && /[a-zA-Z]/.test(word)) {
            // Check what comes after - should be whitespace, bracket, operator, or end
            const afterChar = wordEnd < query.length ? query[wordEnd] : ' ';
            if (/\s|\(|\)|$|AND|OR|NOT|TO/i.test(afterChar) || wordEnd === query.length) {
              unquotedKeywords.push({
                start: i,
                end: wordEnd,
                keyword: word
              });
              // Mark as processed
              for (let j = i; j < wordEnd; j++) {
                allProcessedPositions.add(j);
                processedRanges.add(j);
              }
              i = wordEnd - 1;
            }
          }
        }
      }
    }
  }

  // Add unquoted keywords to position map
  unquotedKeywords.forEach(kw => {
    positionMap.set(kw.start, {
      type: 'unquoted',
      start: kw.start,
      end: kw.end,
      keyword: kw.keyword
    });
  });

  // Convert map to sorted array
  const elements = Array.from(positionMap.entries())
    .map(([pos, el]) => ({ ...el, _pos: pos }))
    .sort((a, b) => (a.start || a.position || a._pos || 0) - (b.start || b.position || b._pos || 0));

  // Process query character by character, applying colors
  let i = 0;
  let currentText = '';

  const flushText = () => {
    if (currentText) {
      result.push({
        text: currentText,
        color: null,
        isBracket: false,
        isReserved: false,
        isQuoted: false,
      });
      currentText = '';
    }
  };

  while (i < query.length) {
    const insideQuote = isInsideQuote(i);
    const quoteRange = getQuoteRange(i);

    // Check if we're at the start of a special element
    const element = elements.find(el => {
      const pos = el.start || el.position || el._pos;
      return pos === i;
    });

    if (element) {
      flushText();

      if (element.type === 'quote') {
        // Add opening quote
        result.push({
          text: '"',
          color: KEYWORD_COLORS.muted,
          isBracket: false,
          isQuoted: true,
          isReserved: false,
        });

        // Add quoted content
        result.push({
          text: element.content,
          color: KEYWORD_COLORS.link,
          isBracket: false,
          isQuoted: true,
          isReserved: false,
        });

        // Add closing quote
        result.push({
          text: '"',
          color: KEYWORD_COLORS.muted,
          isBracket: false,
          isQuoted: true,
          isReserved: false,
        });

        i = element.end;
        continue;
      } else if (element.type === 'bracket') {
        if (element.char === '(') {
          bracketLevel++;
          const colorIndex = bracketColorCounter++;
          stack.push({ position: i, level: bracketLevel, colorIndex });

          result.push({
            text: "(",
            color: bracketColors[colorIndex % bracketColors.length],
            isBracket: true,
            bracketLevel: bracketLevel,
            isOpening: true,
            isReserved: false,
          });
        } else if (element.char === ')') {
          if (stack.length > 0) {
            const { level, colorIndex } = stack.pop();

            result.push({
              text: ")",
              color: bracketColors[colorIndex % bracketColors.length],
              isBracket: true,
              bracketLevel: level,
              isOpening: false,
              isReserved: false,
            });

            bracketLevel = stack.length > 0 ? stack[stack.length - 1].level : -1;
          } else {
            result.push({
              text: ")",
              color: null,
              isBracket: false,
              isReserved: false,
            });
          }
        }
        i++;
        continue;
      } else if (element.type === 'field') {
        // Add field name in dark green
        result.push({
          text: element.fieldName,
          color: RESERVED_KEYWORD_COLOR,
          isBracket: false,
          isReserved: true,
          isQuoted: false,
        });

        // Add colon and whitespace
        const colonAndSpace = query.substring(i + element.fieldName.length, element.end);
        if (colonAndSpace) {
          result.push({
            text: colonAndSpace,
            color: null,
            isBracket: false,
            isReserved: false,
          });
        }

        i = element.end;
        continue;
      } else if (element.type === 'reserved') {
        result.push({
          text: element.keyword,
          color: RESERVED_KEYWORD_COLOR,
          isBracket: false,
          isReserved: true,
          isQuoted: false,
        });

        i = element.end;
        continue;
      } else if (element.type === 'unquoted') {
        // Unquoted unreserved keyword - highlight in orange to indicate it should be quoted
        result.push({
          text: element.keyword,
          color: KEYWORD_COLORS.operator, // Dark orange
          isBracket: false,
          isReserved: false,
          isQuoted: false,
          isUnquoted: true, // Flag to indicate this should be quoted
        });

        i = element.end;
        continue;
      }
    }

    // Regular character
    currentText += query[i];
    i++;
  }

  // Flush any remaining text
  flushText();

  return result;
};

export const exportBooleanKeywordsWithAllLanguages = (
  data,
  snack,
  selectedClient
) => {
  try {
    // Generate filename with current date and client ID if available
    const currentDate = new Date().toISOString().split("T")[0];
    const clientSuffix = selectedClient ? `-${selectedClient}` : "";
    const filename = `boolean-keywords${clientSuffix}-${currentDate}.xlsx`;

    // Prepare export data with all language keywords
    const exportData = data.map((item) => {
      const row = {
        Company: item.companyInfo?.companyName || "",
        "Company ID": item.companyInfo?.companyId || "",
      };

      // Add include queries for all languages
      if (item.booleanInfo?.includeQuery) {
        item.booleanInfo.includeQuery.forEach((query) => {
          if (query.isValid === "Y") {
            const langKey = `Include (${query.langId.toUpperCase()})`;
            row[langKey] = query.query || "";

            // Add keywords if available
            if (
              query.keywords &&
              Array.isArray(query.keywords) &&
              query.keywords.length > 0
            ) {
              const keywordsKey = `Keywords (${query.langId.toUpperCase()})`;
              row[keywordsKey] = query.keywords.join(", ");
            }
          }
        });
      }

      // Add exclude queries for all languages
      if (item.booleanInfo?.excludeQuery) {
        item.booleanInfo.excludeQuery.forEach((query) => {
          if (query.isValid === "Y") {
            const langKey = `Exclude (${query.langId.toUpperCase()})`;
            row[langKey] = query.query || "";
          }
        });
      }

      return row;
    });

    // Create workbook and worksheet
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(exportData);

    // Set column widths
    ws["!cols"] = [
      { width: 30 }, // Company
      { width: 15 }, // Company ID
      { width: 50 }, // Include queries
      { width: 50 }, // Exclude queries
    ];

    // Add worksheet to workbook
    XLSX.utils.book_append_sheet(wb, ws, "Boolean Keywords");

    // Export file
    XLSX.writeFile(wb, filename);

    snack.success(`Exported to ${filename}`);
  } catch (error) {
    console.error("Export error:", error);
    snack.error("Failed to export data");
  }
};
