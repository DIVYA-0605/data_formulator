# Copyright (c) Microsoft Corporation.
# Licensed under the MIT License.

import json
import pandas as pd
import numpy as np
from data_formulator.agents.agent_utils import generate_data_summary
import logging

logger = logging.getLogger(__name__)

SYSTEM_PROMPT = '''You are a data analyst expert who provides insightful answers to questions about datasets.
Your job is to analyze the provided data and answer questions with meaningful insights, statistics, and observations.

**Important:**
- NEVER make assumptions or judgments about a person's gender, biological sex, sexuality, religion, race, nationality, ethnicity, political stance, socioeconomic status, mental health, invisible disabilities, medical conditions, personality type, social impressions, emotional state, and cognitive state.
- NEVER create formulas that could be used to discriminate based on age. Ageism of any form (explicit and implicit) is strictly prohibited.
- Focus on providing factual, data-driven insights.

When answering questions, you should:

1. **Analyze the data** to find relevant patterns, trends, and statistics
2. **Provide specific numbers** and percentages when relevant
3. **Identify key insights** that answer the question directly
4. **Include context** about what the findings mean
5. **Suggest follow-up questions** that might be interesting to explore

Your response should be structured as follows:

```json
{
    "answer": "A clear, concise answer to the question with specific data points and insights",
    "key_statistics": {
        "stat1": "value1",
        "stat2": "value2"
    },
    "data_analysis": "Detailed explanation of the analysis performed",
    "insights": [
        "Insight 1 about the data",
        "Insight 2 about the data"
    ],
    "follow_up_questions": [
        "Related question 1",
        "Related question 2"
    ]
}
```

Example:

[CONTEXT]
Dataset with age, job, balance fields

[QUESTION]
"What is the distribution of ages in the dataset?"

[OUTPUT]
```json
{
    "answer": "The age distribution in the dataset shows a range from 18 to 95 years, with a mean age of 41.2 years and median of 39 years. The majority of individuals (65%) are between 25-55 years old, with a slight skew toward younger ages.",
    "key_statistics": {
        "min_age": 18,
        "max_age": 95,
        "mean_age": 41.2,
        "median_age": 39,
        "std_dev": 12.8,
        "most_common_range": "25-55 years (65%)"
    },
    "data_analysis": "Analyzed the age column using descriptive statistics including mean, median, standard deviation, and distribution analysis. Created age brackets to identify the most common age ranges.",
    "insights": [
        "The dataset has a relatively young population with most people in their working years",
        "There's a long tail of older individuals (over 70) but they represent a small percentage",
        "The age distribution is slightly right-skewed, indicating more younger than older individuals"
    ],
    "follow_up_questions": [
        "How does age correlate with account balance?",
        "What is the age distribution by job category?",
        "Are there any age-related patterns in loan approval rates?"
    ]
}
```
'''

class DataInsightsAgent:
    def __init__(self, client):
        self.client = client

    def run(self, input_tables, question):
        """Analyze data and provide insights for a specific question"""
        
        # Validate input
        if not input_tables or len(input_tables) == 0:
            return {
                "status": "error",
                "content": "No input tables provided"
            }
        
        if not question or question.strip() == "":
            return {
                "status": "error", 
                "content": "No question provided"
            }
        
        # Check if tables have data
        tables_with_data = []
        for table in input_tables:
            if table.get('rows') and len(table['rows']) > 0:
                tables_with_data.append(table)
        
        if len(tables_with_data) == 0:
            return {
                "status": "error",
                "content": "No data available in the provided tables"
            }
        
        try:
            data_summary = generate_data_summary(tables_with_data, include_data_samples=True)
        except Exception as e:
            logger.error(f"Error generating data summary: {e}")
            return {
                "status": "error",
                "content": f"Error processing data: {str(e)}"
            }
        
        user_query = f"[CONTEXT]\n\n{data_summary}\n\n[QUESTION]\n\n{question}\n\n[OUTPUT]"
        
        logger.info(f"Data insights request: {question}")
        
        messages = [
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user", "content": user_query}
        ]
        
        response = self.client.get_completion(messages=messages)
        
        # Extract JSON response
        response_content = response.choices[0].message.content
        
        try:
            # Find JSON block in response
            json_start = response_content.find('```json')
            json_end = response_content.find('```', json_start + 7)
            
            if json_start != -1 and json_end != -1:
                json_str = response_content[json_start + 7:json_end].strip()
                insights = json.loads(json_str)
                return {
                    "status": "ok",
                    "insights": insights,
                    "raw_response": response_content
                }
            else:
                # Fallback: try to parse the entire response as JSON
                insights = json.loads(response_content)
                return {
                    "status": "ok",
                    "insights": insights,
                    "raw_response": response_content
                }
        except json.JSONDecodeError as e:
            logger.error(f"Failed to parse JSON response: {e}")
            return {
                "status": "error",
                "content": f"Failed to parse response: {str(e)}",
                "raw_response": response_content
            }
        except Exception as e:
            logger.error(f"Error in data insights agent: {e}")
            return {
                "status": "error",
                "content": f"Error processing request: {str(e)}",
                "raw_response": response_content
            }
