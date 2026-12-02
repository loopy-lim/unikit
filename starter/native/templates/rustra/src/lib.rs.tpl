use unikit_bridge::prelude::*;

#[derive(Debug, serde::Serialize, serde::Deserialize, schemars::JsonSchema)]
#[serde(rename_all = "camelCase")]
pub struct EchoInput {
    pub message: String,
}

#[derive(Debug, serde::Serialize, serde::Deserialize, schemars::JsonSchema)]
#[serde(rename_all = "camelCase")]
pub struct EchoOutput {
    pub message: String,
}

#[unikit_bridge::command]
fn echo(input: EchoInput) -> Result<EchoOutput> {
    Ok(EchoOutput { message: input.message })
}

pub fn package() -> Package {
    Package::builder("app.demo").command_fn(echo).build()
}
