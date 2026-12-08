provider "aws" {
    region = "ap-south-1"
}

resource "aws_ecr_repository" "rag_api" {
    name = "rag-api"
    force_delete = true
}

resource "aws_iam_openid_connect_provider" "github" {
    url = "https://token.actions.githubusercontent.com"
    client_id_list = ["sts.amazonaws.com"]
}

resource "aws_iam_role" "github_deploy" {
    name = "github_deploy"
    assume_role_policy = jsonencode({
        Version = "2012-10-17"
        Statement = [{
            Effect = "Allow"
            Principal = {
                Federated = aws_iam_openid_connect_provider.github.arn }
            Action = "sts:AssumeRoleWithWebIdentity"
            Condition = {
                StringEquals = {
                    "token.actions.githubusercontent.com:aud" = "sts.amazonaws.com"
                    "token.actions.githubusercontent.com:sub" = "repo:10xvick/dotnetapi_template:ref:refs/heads/main"
                }
            }
        }]
    })
}

resource "aws_iam_role_policy_attachment" "github_ecr" {
    role = aws_iam_role.github_deploy.name
    policy_arn = "arn:aws:iam::aws:policy/AmazonEC2ContainerRegistryPowerUser"
}
